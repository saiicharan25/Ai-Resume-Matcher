import os
import re
import io
from typing import List, Optional
import pandas as pd
import numpy as np
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import pypdf
import docx

# Import our skills dictionary
from skills_dictionary import SKILLS_DICT

app = FastAPI(title="AI Resume Matcher - ML & Analytics Microservice", root_path="/ml")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables to store model and cached data
model = None
df_postings = None
df_companies = None
df_skills = None
df_industries = None
job_embeddings = None
job_list = []

# Predefined industry names mapping for analytics
INDUSTRY_NAMES = {
    1: "IT Services & Software",
    2: "Artificial Intelligence",
    3: "Cloud Computing",
    4: "Internet Products",
    5: "Data Analytics",
    6: "Management Consulting"
}

def load_dataset():
    global df_postings, df_companies, df_skills, df_industries, job_list, job_embeddings, model
    try:
        print("Loading dataset files...")
        df_postings = pd.read_csv("data/postings.csv")
        df_companies = pd.read_csv("data/companies.csv")
        df_skills = pd.read_csv("data/job_skills.csv")
        df_industries = pd.read_csv("data/job_industries.csv")
        
        # Merge companies details into postings
        df_merged = df_postings.merge(df_companies, on="company_id", suffixes=('', '_company'))
        
        job_list = df_merged.to_dict(orient="records")
        print(f"Loaded {len(job_list)} job postings successfully.")
        
        # Initialize model
        print("Loading SentenceTransformer model 'all-MiniLM-L6-v2'...")
        model = SentenceTransformer('all-MiniLM-L6-v2')
        print("Model loaded successfully.")
        
        # Precompute job embeddings for recommendations
        print("Precomputing embeddings for all job postings...")
        job_texts = []
        for job in job_list:
            # Combine title and description for richer semantic matching
            job_texts.append(f"{job['title']} {job['description']}")
            
        job_embeddings = model.encode(job_texts, show_progress_bar=False)
        print("Job embeddings cached successfully.")
        
    except Exception as e:
        print(f"Error loading dataset or model: {e}")

@app.on_event("startup")
async def startup_event():
    load_dataset()

# Helper: Extract text from PDF
def extract_text_from_pdf(file_bytes: bytes) -> str:
    pdf_file = io.BytesIO(file_bytes)
    reader = pypdf.PdfReader(pdf_file)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text

# Helper: Extract text from Docx
def extract_text_from_docx(file_bytes: bytes) -> str:
    docx_file = io.BytesIO(file_bytes)
    doc = docx.Document(docx_file)
    text = ""
    for para in doc.paragraphs:
        text += para.text + "\n"
    return text

# Helper: Regex skill extraction
def extract_skills_from_text(text: str) -> dict:
    extracted_skills = {}
    text_lower = text.lower()
    
    # Simple boundaries or regex mapping to search for terms
    for category, skills in SKILLS_DICT.items():
        extracted_skills[category] = []
        for skill_canonical, patterns in skills.items():
            for pattern in patterns:
                # Compile regex with word boundaries unless it has symbols like ++ or #
                if "++" in pattern or "#" in pattern or "." in pattern:
                    # Escape or use custom boundary logic for tech skills
                    regex_str = r'(?:^|[^a-zA-Z0-9])' + pattern + r'(?:$|[^a-zA-Z0-9])'
                else:
                    regex_str = r'\b' + pattern + r'\b'
                
                if re.search(regex_str, text_lower):
                    extracted_skills[category].append(skill_canonical)
                    break # Matches once, move to next skill
                    
        # Clean up empty categories
        if not extracted_skills[category]:
            del extracted_skills[category]
            
    # Return flat list as well
    flat_skills = []
    for cat_skills in extracted_skills.values():
        flat_skills.extend(cat_skills)
        
    return {
        "categorized": extracted_skills,
        "flat": list(set(flat_skills))
    }

class TextMatchRequest(BaseModel):
    resume_text: str
    job_description: str

class MatchResponse(BaseModel):
    match_score: int
    matched_skills: List[str]
    missing_skills: List[str]
    skills_found: List[str]

@app.post("/match", response_model=MatchResponse)
async def match_resume_jd(payload: TextMatchRequest):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded yet.")
    
    resume_text = payload.resume_text
    jd_text = payload.job_description
    
    # 1. Cosine similarity
    embeddings = model.encode([resume_text, jd_text])
    sim = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
    # Map score to percentage (0.0 to 1.0 -> 0% to 100%)
    # Let's calibrate a bit so similarity of 0.1-0.2 doesn't look like "10% match",
    # we can scale it or return as percentage. Clean linear mapping is fine.
    match_percentage = int(max(0.0, min(1.0, sim)) * 100)
    
    # 2. Skill extraction
    resume_skills = extract_skills_from_text(resume_text)["flat"]
    jd_skills = extract_skills_from_text(jd_text)["flat"]
    
    # Identify matched and missing
    matched_skills = [s for s in jd_skills if s in resume_skills]
    missing_skills = [s for s in jd_skills if s not in resume_skills]
    
    return MatchResponse(
        match_score=match_percentage,
        matched_skills=matched_skills,
        missing_skills=missing_skills,
        skills_found=resume_skills
    )

@app.post("/extract-skills")
async def extract_skills(file: UploadFile = File(None), text: str = Form(None)):
    raw_text = ""
    filename = "text_input"
    
    if file:
        filename = file.filename
        content = await file.read()
        if filename.endswith(".pdf"):
            raw_text = extract_text_from_pdf(content)
        elif filename.endswith(".docx"):
            raw_text = extract_text_from_docx(content)
        else:
            raw_text = content.decode("utf-8", errors="ignore")
    elif text:
        raw_text = text
    else:
        raise HTTPException(status_code=400, detail="Provide either a file or text input.")
        
    if not raw_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract any readable text.")
        
    skills_data = extract_skills_from_text(raw_text)
    
    return {
        "filename": filename,
        "raw_text": raw_text,
        "skills": skills_data["categorized"],
        "skills_flat": skills_data["flat"]
    }

class RecommendRequest(BaseModel):
    resume_text: str
    top_n: int = 5

@app.post("/recommendations")
async def recommend_jobs(payload: RecommendRequest):
    if model is None or job_embeddings is None:
        raise HTTPException(status_code=500, detail="Data or Model not ready.")
        
    resume_emb = model.encode([payload.resume_text])
    similarities = cosine_similarity(resume_emb, job_embeddings)[0]
    
    # Get top N jobs index
    top_indices = np.argsort(similarities)[::-1][:payload.top_n]
    
    recommendations = []
    for idx in top_indices:
        job = job_list[idx]
        score = float(similarities[idx])
        # Format the score as a percentage match (e.g. 78)
        match_pct = int(max(0.0, min(1.0, score)) * 100)
        
        recommendations.append({
            "job_id": job["job_id"],
            "title": job["title"],
            "company_name": job["name"],
            "company_size": job["company_size"],
            "location": f"{job['city']}, {job['state']}",
            "work_type": job["formatted_work_type"],
            "experience_level": job["formatted_experience_level"],
            "min_salary": job["min_salary"],
            "max_salary": job["max_salary"],
            "pay_period": job["pay_period"],
            "description": job["description"],
            "job_url": job["job_posting_url"],
            "match_score": match_pct
        })
        
    return recommendations

@app.get("/analytics")
async def get_market_analytics():
    if df_postings is None or df_skills is None or df_companies is None:
        raise HTTPException(status_code=500, detail="Data files not loaded.")
        
    # 1. Top In-Demand Skills Ranked
    # Group by skill abbreviation and count
    top_skills_df = df_skills['skill_abr'].value_counts().reset_index()
    top_skills_df.columns = ['skill', 'count']
    top_skills = top_skills_df.head(10).to_dict(orient="records")
    
    # 2. Hiring trends over time (postings per month)
    # Convert listed_time timestamp to datetime
    df_postings_with_date = df_postings.copy()
    df_postings_with_date['date'] = pd.to_datetime(df_postings_with_date['listed_time'], unit='ms')
    df_postings_with_date['year_month'] = df_postings_with_date['date'].dt.to_period('M').astype(str)
    
    trends_df = df_postings_with_date['year_month'].value_counts().sort_index().reset_index()
    trends_df.columns = ['month', 'postings_count']
    hiring_trends = trends_df.to_dict(orient="records")
    
    # 3. Salary Distribution by Experience Level
    salary_exp_df = df_postings.groupby('formatted_experience_level').agg(
        avg_min_salary=('min_salary', 'mean'),
        avg_max_salary=('max_salary', 'mean'),
        med_salary=('med_salary', 'median'),
        postings_count=('job_id', 'count')
    ).reset_index()
    salary_distribution = salary_exp_df.to_dict(orient="records")
    
    # 4. Top hiring companies
    company_counts = df_postings['company_id'].value_counts().reset_index()
    company_counts.columns = ['company_id', 'postings_count']
    company_merged = company_counts.merge(df_companies, on='company_id')
    top_companies = company_merged[['name', 'postings_count', 'city', 'state']].head(8).to_dict(orient="records")
    
    # 5. Top hiring industries
    industry_counts = df_industries['industry_id'].value_counts().reset_index()
    industry_counts.columns = ['industry_id', 'postings_count']
    industry_counts['industry_name'] = industry_counts['industry_id'].map(INDUSTRY_NAMES).fillna("Other Industry")
    # Group by name to sum up "Other Industry" if any
    industry_grouped = industry_counts.groupby('industry_name')['postings_count'].sum().reset_index()
    industry_distribution = industry_grouped.sort_values(by='postings_count', ascending=False).to_dict(orient="records")
    
    return {
        "top_skills": top_skills,
        "hiring_trends": hiring_trends,
        "salary_distribution": salary_distribution,
        "top_companies": top_companies,
        "industry_distribution": industry_distribution
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
