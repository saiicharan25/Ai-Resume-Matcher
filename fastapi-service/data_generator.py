import os
import csv
import random
from datetime import datetime, timedelta

# Create the data folder if it doesn't exist
os.makedirs("data", exist_ok=True)

# Predefined companies
company_names = [
    ("TechCorp", 5, "CA", "USA", "San Francisco"),
    ("DevSoft", 4, "WA", "USA", "Seattle"),
    ("CloudySystems", 3, "NY", "USA", "New York"),
    ("NetWeb Solutions", 2, "TX", "USA", "Austin"),
    ("DataFlow AI", 3, "MA", "USA", "Boston"),
    ("Fintech Hub", 4, "NY", "USA", "New York"),
    ("BioHealth Tech", 3, "NC", "USA", "Raleigh"),
    ("CyberShield Security", 2, "VA", "USA", "Arlington"),
    ("RetailPrime", 5, "WA", "USA", "Seattle"),
    ("AutoDrive Autonomous", 3, "CA", "USA", "San Jose"),
    ("EduTech Systems", 2, "IL", "USA", "Chicago"),
    ("GreenEnergy Inc", 3, "CO", "USA", "Denver"),
    ("Alpha Hedge Fund", 2, "CT", "USA", "Greenwich"),
    ("MediaSphere", 4, "CA", "USA", "Los Angeles"),
    ("LogisticsPro", 4, "GA", "USA", "Atlanta"),
    ("Apex Consulting", 3, "IL", "USA", "Chicago"),
    ("PixelDesign Agency", 1, "OR", "USA", "Portland"),
    ("Innovate Mobile", 2, "FL", "USA", "Miami"),
    ("DeepMinders", 2, "CA", "USA", "Palo Alto"),
    ("SaaSify", 2, "UT", "USA", "Salt Lake City")
]

# Generate more companies to make 100
for i in range(21, 101):
    comp_type = random.choice(["Tech", "Solutions", "Systems", "Group", "Global", "Partners", "AI", "Lab"])
    name = f"Company_{i} {comp_type}"
    size = random.randint(1, 5) # 1: Small, 5: Mega Enterprise
    state = random.choice(["CA", "NY", "TX", "WA", "MA", "IL", "CO", "GA", "FL", "NC"])
    city = random.choice(["San Francisco", "New York", "Austin", "Seattle", "Boston", "Chicago", "Denver", "Atlanta", "Miami", "Charlotte"])
    company_names.append((name, size, state, "USA", city))

# Predefined roles & details
role_templates = [
    {
        "title": "Software Engineer",
        "industry": "IT Services / Software Development",
        "skills": ["java", "spring boot", "sql", "git", "rest api", "oop", "docker"],
        "min_sal": 90000, "max_sal": 150000,
        "desc": "We are seeking a talented Software Engineer to join our core backend team. You will design and develop highly scalable services using Java and Spring Boot. Responsibilities include building robust REST APIs, optimizing SQL databases, and containerizing services using Docker. The ideal candidate has experience with Git version control, understands OOP principles, and enjoys working in an Agile team environment."
    },
    {
        "title": "Frontend Developer",
        "industry": "IT Services / Software Development",
        "skills": ["javascript", "typescript", "react", "html", "css", "redux", "git"],
        "min_sal": 85000, "max_sal": 140000,
        "desc": "Join our frontend engineering team to build interactive, state-of-the-art web applications. You will write clean React components using TypeScript and style them beautifully. Familiarity with global state management (Redux) and modern CSS architectures is required. You will collaborate closely with UI/UX designers to translate Figma mockups into working web pages, ensuring responsive layouts and top performance."
    },
    {
        "title": "Data Scientist",
        "industry": "Artificial Intelligence / Tech",
        "skills": ["python", "machine learning", "pandas", "numpy", "pytorch", "scikit-learn", "sql"],
        "min_sal": 100000, "max_sal": 175000,
        "desc": "We are looking for a Data Scientist to extract insights from massive datasets and build predictive models. You will perform exploratory data analysis using Python, Pandas, and NumPy. Responsibilities include designing, training, and deploying machine learning models using Scikit-Learn and PyTorch. Experience with writing complex SQL queries and building data pipelines is highly preferred. Soft skills like communication are critical to present results to executives."
    },
    {
        "title": "DevOps Engineer",
        "industry": "Cloud Computing / Infrastructure",
        "skills": ["aws", "docker", "kubernetes", "terraform", "ci/cd", "linux", "shell"],
        "min_sal": 110000, "max_sal": 180000,
        "desc": "We are hiring a DevOps Engineer to automate and scale our cloud infrastructure. You will manage our AWS-based hosting environment, write Terraform scripts for Infrastructure as Code, and deploy services to Kubernetes clusters. You will build and maintain CI/CD pipelines using GitHub Actions or Jenkins. Strong Linux administration and shell scripting skills are essential. You will collaborate with developers to optimize deployment flows and security."
    },
    {
        "title": "Full Stack Engineer",
        "industry": "Internet / Software Product",
        "skills": ["javascript", "react", "node.js", "express", "postgresql", "rest api", "git"],
        "min_sal": 95000, "max_sal": 160000,
        "desc": "Looking for a versatile Full Stack Developer to build product features from database to frontend UI. You will develop backend services in Node.js/Express, connect them to PostgreSQL databases, and build responsive frontend user interfaces in React. Familiarity with REST APIs, Git workflow, and cloud hosting is required. A collaborative mindset and willingness to learn are critical."
    },
    {
        "title": "Data Engineer",
        "industry": "Data Analytics",
        "skills": ["python", "sql", "big data", "data engineering", "aws", "postgresql", "problem solving"],
        "min_sal": 105000, "max_sal": 165000,
        "desc": "We are seeking a Data Engineer to design and build scalable data pipelines (ETL). You will write Python code and SQL queries to ingest, transform, and load data from various sources into our PostgreSQL warehouse on AWS. Experience with big data frameworks (Apache Spark) is a plus. You should possess strong analytical problem-solving skills to troubleshoot pipeline failures and maintain data quality."
    },
    {
        "title": "Machine Learning Engineer",
        "industry": "Artificial Intelligence / Tech",
        "skills": ["python", "deep learning", "pytorch", "tensorflow", "llm", "machine learning", "git"],
        "min_sal": 120000, "max_sal": 200000,
        "desc": "Our AI Lab is hiring an ML Engineer to work on state-of-the-art Large Language Models (LLMs) and deep learning applications. You will develop and optimize deep learning training pipelines using PyTorch or TensorFlow, fine-tune open-source models, and set up evaluation rigs. The position requires strong coding skills in Python, Git version control, and experience deploying models in production environments."
    },
    {
        "title": "Product Manager",
        "industry": "Management Consulting",
        "skills": ["agile", "project management", "leadership", "communication", "collaboration", "analytics"],
        "min_sal": 100000, "max_sal": 170000,
        "desc": "We are looking for a Product Manager to guide our product lifecycle from concept to launch. You will define the product roadmap, gather customer requirements, and collaborate with engineering and design teams. Strong communication, project management, and team leadership skills are required. Experience working in an Agile/Scrum framework and utilizing data analytics for product decisions is a big plus."
    }
]

# Write companies.csv
companies_file = "data/companies.csv"
with open(companies_file, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["company_id", "name", "company_size", "state", "country", "city", "description", "url"])
    for idx, (name, size, state, country, city) in enumerate(company_names, start=1):
        desc = f"{name} is a leading player in its industry, dedicated to innovation and delivering value to our customers."
        url = f"https://www.{name.lower().replace(' ', '').replace('_', '')}.com"
        writer.writerow([idx, name, size, state, country, city, desc, url])

# Write postings.csv, job_skills.csv, job_industries.csv
postings_file = "data/postings.csv"
job_skills_file = "data/job_skills.csv"
job_industries_file = "data/job_industries.csv"

# Pre-defined industries to industry IDs mapping
industry_map = {
    "IT Services / Software Development": 1,
    "Artificial Intelligence / Tech": 2,
    "Cloud Computing / Infrastructure": 3,
    "Internet / Software Product": 4,
    "Data Analytics": 5,
    "Management Consulting": 6
}

postings = []
job_skills = []
job_industries = []

start_date = datetime(2023, 1, 1)

# Generate 500 job postings
for job_id in range(1001, 1501):
    template = random.choice(role_templates)
    company_idx = random.randint(1, len(company_names))
    company = company_names[company_idx - 1]
    
    # Randomize title a bit
    level = random.choice(["Junior ", "Senior ", "Lead ", "", "Principal "])
    title = f"{level}{template['title']}"
    
    # Calculate experience level based on prefix
    if "Junior" in level:
        exp_level = "Entry level"
        sal_multiplier = 0.8
    elif "Senior" in level:
        exp_level = "Mid-Senior level"
        sal_multiplier = 1.3
    elif "Lead" in level or "Principal" in level:
        exp_level = "Director"
        sal_multiplier = 1.6
    else:
        exp_level = random.choice(["Associate", "Mid-Senior level"])
        sal_multiplier = 1.0
        
    work_type = random.choice(["Remote", "Hybrid", "On-site"])
    
    min_salary = int(template["min_sal"] * sal_multiplier * random.uniform(0.9, 1.1))
    max_salary = int(template["max_sal"] * sal_multiplier * random.uniform(0.9, 1.1))
    med_salary = (min_salary + max_salary) // 2
    
    # Random listed date between 2023-01-01 and 2024-12-31
    days_to_add = random.randint(0, 730)
    listed_date = start_date + timedelta(days=days_to_add)
    listed_timestamp = int(listed_date.timestamp() * 1000)
    
    views = random.randint(10, 500)
    applies = random.randint(2, int(views * 0.4) + 2)
    
    # Job URL
    url = f"https://www.linkedin.com/jobs/view/{job_id}"
    
    # Assemble description
    desc = f"Position: {title}\nCompany: {company[0]}\nLocation: {company[4]}, {company[2]}\nType: {work_type} - {exp_level}\n\n{template['desc']}"
    
    postings.append([
        job_id, company_idx, title, desc, max_salary, med_salary, min_salary, 
        "YEARLY", work_type, exp_level, views, applies, listed_timestamp, url
    ])
    
    # Job skills
    for skill in template["skills"]:
        # Match skill abbreviation/name
        job_skills.append([job_id, skill])
        
    # Job industries
    ind_name = template["industry"]
    ind_id = industry_map.get(ind_name, 1)
    job_industries.append([job_id, ind_id])

# Write postings.csv
with open(postings_file, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow([
        "job_id", "company_id", "title", "description", "max_salary", "med_salary", 
        "min_salary", "pay_period", "formatted_work_type", "formatted_experience_level", 
        "views", "applies", "listed_time", "job_posting_url"
    ])
    writer.writerows(postings)

# Write job_skills.csv
with open(job_skills_file, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["job_id", "skill_abr"])
    writer.writerows(job_skills)

# Write job_industries.csv
with open(job_industries_file, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["job_id", "industry_id"])
    writer.writerows(job_industries)

print("Dataset generation completed! Saved to the 'data/' directory.")
print(f"Generated {len(postings)} job postings, {len(company_names)} companies.")
