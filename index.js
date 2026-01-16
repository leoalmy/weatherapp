const sqlite3 = require('sqlite3').verbose();
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');

// ==========================================
// IMPORT DU JSON DE TRADUCTION
// ==========================================
const translations = require('./translations.json'); 
// Node met ce fichier en cache, c'est super rapide !

const app = express();
app.listen(3000, () => console.log('listening at 3000'));
app.use('/weatherapp', express.static('public'));
app.use(express.static('public')); 
app.use(express.json({limit: '1mb'}));

const db = new sqlite3.Database('./weatherApp.db', (err) => {
  if (err) { console.log(err.message); } 
  else { console.log('Connecté à la base de données SQLite.'); }
});

db.serialize(function() {
  let sql = 'CREATE TABLE IF NOT EXISTS geoloc(id INTEGER PRIMARY KEY, latitude TEXT NOT NULL, longitude TEXT NOT NULL, timestamp REAL NOT NULL, mood TEXT, city TEXT, country TEXT, condition TEXT, temperature TEXT, defra TEXT, pm25 TEXT)';
  db.run(sql, (err) => { if (err) console.log(err.message); });
});

function insert(lat, long, timestamp, mood, city, country, condition, temperature, defra, pm25){
  db.serialize(function() {
    const stmt = db.prepare('INSERT INTO geoloc(latitude, longitude, timestamp, mood, city, country, condition, temperature, defra, pm25) VALUES (?,?,?,?,?,?,?,?,?,?)');
    stmt.run(lat, long, timestamp, mood, city, country, condition, temperature, defra, pm25);
    stmt.finalize((err) => { if (err) console.log(err.message); });
  });
}

function afficher(){
  db.serialize(function() {
    db.each('SELECT id, latitude, longitude, timestamp, mood, city, country, condition, temperature, defra, pm25 FROM geoloc', (err, row) => {
      console.log(row.id + ' | ' + row.latitude + ' | ' + row.longitude + ' | ' + row.timestamp + ' | ' + row.mood + ' | ' + row.city + ' | ' + row.country);
    });
  });
}

async function databaseInsert(data){
  let resultInsert = await insert(data.lat, data.long, data.timestamp, data.mood, data.city, data.country, data.condition, data.temperature, data.defra, data.pm25);
  let resultAfficher = await afficher();
}

app.post('/api', (request, response) => {
    console.log('I got a request');
    const data = request.body;
    const timestamp = Date.now();
    data.timestamp = timestamp;
    databaseInsert(data);
    response.json({
        status: 'success',
        latitude: data.lat,
        longitude: data.long,
        timestamp: data.timestamp,
        mood: data.mood
    });
});

// ==========================================
// ROUTE METEO AVEC TRADUCTION JSON
// ==========================================
app.get('/weather/:lat/:long', async (request, response) => {
  const lat = request.params.lat;
  const long = request.params.long;

  try {
    const weatherapiKey = process.env.WEATHER_API_KEY;
    // On garde lang=fr pour la météo
    const apiUrl = `http://api.weatherapi.com/v1/current.json?key=${weatherapiKey}&q=${lat},${long}&aqi=yes&lang=fr`;
    
    const fetchResponse = await fetch(apiUrl);
    const json = await fetchResponse.json();
    
    if (!fetchResponse.ok) {
      console.error('Weather API Error');
      return response.status(400).json({ status: 'API Error', error: json.error ? json.error.message : 'Unknown error' });
    }

    // --- LOGIQUE DE TRADUCTION VIA JSON ---
    if (json.location) {
        // 1. Traduire le PAYS
        // Si le pays existe dans notre liste 'translations.countries', on le prend, sinon on garde l'original
        const enCountry = json.location.country;
        json.location.country = translations.countries[enCountry] || enCountry;

        // 2. Traduire la VILLE
        const enCity = json.location.name;
        // On vérifie dans la liste des villes
        json.location.name = translations.cities[enCity] || enCity;
    }
    // ---------------------------------------
    
    response.json(json);
  }
  catch(error){
    console.error('Error fetching weather data', error);
    return response.json({ status: 'GET Error', message: 'Failed to fetch weather data' });
  }
});

app.get('/api/getAll', (request, response) => {
  const sort = request.query.sort || 'timestamp';
  const order = request.query.order || 'DESC';
  const page = parseInt(request.query.page) || 1;
  const limit = parseInt(request.query.limit) || 10;
  const offset = (page - 1) * limit;

  let orderClause = '';
  // Sécurisation basique du tri
  const validSorts = ['mood', 'city', 'temperature', 'defra', 'timestamp'];
  const safeSort = validSorts.includes(sort) ? sort : 'timestamp';
  
  if (safeSort === 'temperature') orderClause = `ORDER BY CAST(temperature AS REAL) ${order}`;
  else if (safeSort === 'defra') orderClause = `ORDER BY CAST(defra AS INTEGER) ${order}`;
  else orderClause = `ORDER BY ${safeSort} ${order}`;

  db.serialize(function() {
    db.get('SELECT COUNT(*) as total FROM geoloc', (err, countRow) => {
      if (err) return response.json({ status: 'error', message: err.message });

      const total = countRow.total;
      const totalPages = Math.ceil(total / limit);

      db.all(`SELECT id, latitude, longitude, timestamp, mood, city, country, condition, temperature, defra, pm25 FROM geoloc ${orderClause} LIMIT ? OFFSET ?`, [limit, offset], (err, rows) => {
        if (err) {
          response.json({ status: 'error', message: err.message });
        } else {
          response.json({
            status: 'success',
            data: rows,
            pagination: { currentPage: page, totalPages: totalPages, limit: limit, total: total }
          });
        }
      });
    });
  });
});

app.put('/api/update/:id', (request, response) => {
  const id = request.params.id;
  const data = request.body;
  db.serialize(function() {
    const stmt = db.prepare('UPDATE geoloc SET latitude=?, longitude=?, mood=?, city=?, country=?, condition=?, temperature=?, defra=?, pm25=? WHERE id=?');
    stmt.run(data.lat, data.long, data.mood, data.city, data.country, data.condition, data.temperature, data.defra, data.pm25, id);
    stmt.finalize((err) => {
      if (err) response.json({ status: 'error', message: err.message });
      else response.json({ status: 'success', message: 'Record updated successfully', id: id });
    });
  });
});

app.delete('/api/delete/:id', (request, response) => {
  const id = request.params.id;
  db.serialize(function() {
    const stmt = db.prepare('DELETE FROM geoloc WHERE id=?');
    stmt.run(id);
    stmt.finalize((err) => {
      if (err) response.json({ status: 'error', message: err.message });
      else response.json({ status: 'success', message: 'Record deleted successfully', id: id });
    });
  });
});