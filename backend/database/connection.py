import os
import certifi
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME", "pulsewire_db")

if not MONGO_URI:
    raise ValueError("MONGO_URI is missing in the .env file")

client = MongoClient(MONGO_URI, tlsCAFile=certifi.where())
db = client[DB_NAME]

# Collections
raw_news_collection = db["raw_news"]
research_collection = db["research_reports"]
workflows_collection = db["workflows"]
articles_collection = db["articles"]
publish_logs_collection = db["publish_logs"]

# Prevent duplicate articles
raw_news_collection.create_index("link", unique=True)