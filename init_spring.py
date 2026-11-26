import urllib.request
import zipfile
import io
import os

url = (
    "https://start.spring.io/starter.zip"
    "?type=maven-project"
    "&language=java"
    "&groupId=com.resumematcher"
    "&artifactId=backend-spring"
    "&name=backend-spring"
    "&description=AI%20Resume%20Matcher%20Backend"
    "&packageName=com.resumematcher"
    "&dependencies=web,security,data-jpa,h2,mysql,lombok,validation"
    "&javaVersion=21"
)

print("Downloading Spring Boot project zip from start.spring.io...")
headers = {'User-Agent': 'Mozilla/5.0'}
req = urllib.request.Request(url, headers=headers)

try:
    with urllib.request.urlopen(req) as response:
        zip_data = response.read()
    print("Download completed. Extracting to 'backend-spring' directory...")
    
    os.makedirs("backend-spring", exist_ok=True)
    with zipfile.ZipFile(io.BytesIO(zip_data)) as z:
        z.extractall("backend-spring")
        
    print("Spring Boot project initialized successfully!")
except Exception as e:
    print(f"Error initializing Spring Boot project: {e}")
