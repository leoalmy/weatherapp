import sqlite3
import random
import time
import os
from datetime import datetime, timedelta

# Configuration
DB_NAME = "weatherApp.db"
NUM_ROWS = 5000  # Increased row count for better density

# Expanded Cities List (Name, Country, Lat, Lon)
CITIES = [
    ("London", "UK", "51.5074", "-0.1278"),
    ("New York", "USA", "40.7128", "-74.0060"),
    ("Tokyo", "Japan", "35.6762", "139.6503"),
    ("Sydney", "Australia", "-33.8688", "151.2093"),
    ("Paris", "France", "48.8566", "2.3522"),
    ("Berlin", "Germany", "52.5200", "13.4050"),
    ("Mumbai", "India", "19.0760", "72.8777"),
    ("Rio de Janeiro", "Brazil", "-22.9068", "-43.1729"),
    ("Cairo", "Egypt", "30.0444", "31.2357"),
    ("Beijing", "China", "39.9042", "116.4074"),
    ("Cape Town", "South Africa", "-33.9249", "18.4241"),
    ("Toronto", "Canada", "43.6532", "-79.3832"),
    ("Singapore", "Singapore", "1.3521", "103.8198"),
    ("Dubai", "UAE", "25.2048", "55.2708"),
    ("Moscow", "Russia", "55.7558", "37.6173"),
    ("Buenos Aires", "Argentina", "-34.6037", "-58.3816"),
    ("Reykjavik", "Iceland", "64.1265", "-21.8174"),
    ("Seoul", "South Korea", "37.5665", "126.9780"),
    ("Mexico City", "Mexico", "19.4326", "-99.1332"),
    ("Bangkok", "Thailand", "13.7563", "100.5018")
]

MOODS = ["excellent", "happy", "good", "okay", "neutral", "sad", "bad", "angry"]

# Expanded Weather Logic: Condition -> Temperature Range (Celsius)
CONDITIONS = {
    "Sunny": (20, 40),
    "Clear": (10, 25),
    "Cloudy": (10, 22),
    "Rainy": (5, 18),
    "Stormy": (15, 28),
    "Foggy": (0, 12),
    "Snowy": (-10, 2),
    "Windy": (5, 20),
    "Drizzle": (8, 18),
    "Thunderstorm": (18, 30),
    "Blizzard": (-20, -5),
    "Haze": (25, 38)
}

def generate_data():
    # 1. Delete existing DB if it exists
    if os.path.exists(DB_NAME):
        os.remove(DB_NAME)
        print(f"Deleted existing {DB_NAME}")

    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    # 2. Create Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS geoloc(
            id INTEGER PRIMARY KEY, 
            latitude TEXT NOT NULL, 
            longitude TEXT NOT NULL, 
            timestamp REAL NOT NULL, 
            mood TEXT, 
            city TEXT, 
            country TEXT, 
            condition TEXT, 
            temperature TEXT, 
            defra TEXT, 
            pm25 TEXT
        )
    ''')

    data_rows = []
    
    # 3. Generate Rows
    start_time = time.time() - (365 * 24 * 60 * 60) # 1 year ago
    
    for _ in range(NUM_ROWS):
        city_data = random.choice(CITIES)
        city, country, lat, lon = city_data
        
        ts = random.uniform(start_time, time.time())
        condition = random.choice(list(CONDITIONS.keys()))
        
        # Temperature based on condition
        temp_min, temp_max = CONDITIONS[condition]
        temp = round(random.uniform(temp_min, temp_max), 1)
        
        # PM2.5 Logic
        # Haze often implies higher pollution
        if condition == "Haze":
            pm25_val = int(abs(random.gauss(60, 20))) + 20 # Bias higher
        else:
            pm25_val = int(abs(random.gauss(20, 30)))
        
        # Defra Index Calculation
        if pm25_val <= 35:
            defra_val = random.randint(1, 3)
        elif pm25_val <= 53:
            defra_val = random.randint(4, 6)
        elif pm25_val <= 70:
            defra_val = random.randint(7, 9)
        else:
            defra_val = 10
            
        mood = random.choice(MOODS)

        data_rows.append((
            lat, lon, ts, mood, city, country, 
            condition, str(temp), str(defra_val), str(pm25_val)
        ))

    # 4. Insert Data
    cursor.executemany('''
        INSERT INTO geoloc (latitude, longitude, timestamp, mood, city, country, condition, temperature, defra, pm25)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', data_rows)

    conn.commit()
    conn.close()
    return DB_NAME

# Run the generator
db_file = generate_data()