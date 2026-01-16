Une application web moderne qui associe les données météorologiques à l'humeur des utilisateurs, permettant d'explorer la corrélation entre les conditions météorologiques et les états émotionnels.

## 🎯 Fonctionnalités

- **📍 Position Actuelle** : Affiche la météo et l'humeur associée à votre localisation géographique
- **📊 Historique** : Consultez toutes les données météorologiques et d'humeur enregistrées avec pagination
- **📈 Statistiques** : Analysez les tendances et les corrélations entre la météo et l'humeur
- **🗺️ Carte** : Visualisez les données sur une carte interactive
- **🌙 Thème Sombre/Clair** : Interface adaptable avec toggle de thème
- **🌍 Support Multilingue** : Traduction automatique des pays et villes via JSON
- **🔄 Gestion Complète des Données** : CRUD complet (Créer, Lire, Mettre à jour, Supprimer)

## 🛠️ Stack Technologique

### Backend
- **Node.js** avec Express.js v5.2.1
- **SQLite3** v5.1.7 pour la base de données persistante
- **Dotenv** v17.2.3 pour la gestion des variables d'environnement
- **API Météo** : [weatherapi.com](https://www.weatherapi.com/) pour les données en temps réel

### Frontend
- **HTML5** pour la structure sémantique
- **CSS3** avec design responsif et variables CSS
- **Bootstrap 5** pour les composants UI et grille responsive
- **JavaScript** (Vanilla) pour l'interactivité et la géolocalisation
- **Responsive Design** : Mobile-first, compatible avec tous les appareils

### Outils & Scripts
- **Python 3** pour la génération et gestion des données (db_generator.py)
- **PM2** pour le déploiement et la gestion des processus (optionnel)

## 📋 Prérequis

- Node.js (v14 ou supérieur)
- Python 3 (pour la génération de données)
- npm (gestionnaire de paquets Node.js)

## 🚀 Installation

1. **Cloner ou télécharger le projet**
   ```bash
   cd c:\xampp\htdocs\weatherapp
   ```

2. **Installer les dépendances Node.js**
   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**
   - Créez un fichier `.env` à la racine du projet
   - Ajoutez les variables nécessaires :
     ```bash
     WEATHER_API_KEY=votre_clé_weatherapi
     ```
   - Obtenir une clé gratuite sur [weatherapi.com](https://www.weatherapi.com/)

4. **Générer les données initiales (optionnel)**
   ```bash
   python db_generator.py
   ```

## 🎬 Démarrage

1. **Ajouter le script start (si absent)**
   Vérifiez que `package.json` contient :
   ```json
   "scripts": {
     "start": "node index.js"
   }
   ```

2. **Lancer le serveur**
   ```bash
   npm start
   ```
   Le serveur écoutera sur `http://localhost:3000`

3. **Accéder à l'application**
   L'application est accessible via deux chemins :
   - Racine : `http://localhost:3000/`
   - Sous-répertoire : `http://localhost:3000/weatherapp/`
   
   Les deux chemins servent le contenu du dossier `public/`

4. **Naviguer dans l'application**
   - Onglet "Ma Position" : Affiche les conditions actuelles
   - Onglet "Historique" : Voir tous les enregistrements
   - Onglet "Statistiques" : Analyser les données
   - Onglet "Carte" : Visualiser les données géographiques

## 📁 Structure du Projet

```
weatherapp/
├── index.js                    # Serveur Express principal
│   ├── Routes API (CRUD)
│   ├── Intégration WeatherAPI
│   └── Système de traduction JSON
├── db_generator.py             # Générateur de données test (5000 lignes)
├── translations.json           # Traductions des pays et villes (FR)
├── info.json                   # Métadonnées du projet
├── database.txt                # Exemples de données géolocalisées (lat/long)
├── .env                        # Variables d'environnement (WEATHER_API_KEY)
├── weatherApp.db               # Base de données SQLite
├── package.json                # Dépendances Node.js
├── public/                     # Dossier des fichiers statiques (servies par Express)
│   ├── index.html              # Page d'accueil (Ma Position)
│   ├── all.html                # Page d'historique avec pagination
│   ├── stats.html              # Page de statistiques
│   ├── map.html                # Page de carte interactive
│   └── styles.css              # Feuille de styles principale
└── README.md                   # Ce fichier
```

## 📊 Structure de la Base de Données

La table `geoloc` stocke les informations suivantes :

| Colonne | Type | Description |
|---------|------|-------------|
| id | INTEGER | Identifiant unique (clé primaire, auto-incrément) |
| latitude | TEXT | Latitude de la localisation |
| longitude | TEXT | Longitude de la localisation |
| timestamp | REAL | Horodatage de l'enregistrement (ms depuis epoch) |
| mood | TEXT | Humeur associée (excellent, happy, good, okay, neutral, sad, bad, angry) |
| city | TEXT | Ville de la localisation (traduite en français) |
| country | TEXT | Pays (traduit en français) |
| condition | TEXT | Condition météorologique (Sunny, Cloudy, Rainy, etc.) |
| temperature | TEXT | Température en Celsius |
| defra | TEXT | Indice de pollution DEFRA (1-10) |
| pm25 | TEXT | Particules fines PM2.5 (µg/m³) |

### Schéma de création
```sql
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
```
## 💾 Génération de Données de Test

Le script `db_generator.py` génère une base de données test avec :
- **5000 enregistrements** avec des données réalistes
- **20 villes mondiales** : Londres, New York, Tokyo, Sydney, Paris, Berlin, Mumbai, Rio, Le Caire, Beijing, etc.
- **12 conditions météorologiques** : Sunny, Clear, Cloudy, Rainy, Stormy, Foggy, Snowy, Windy, etc.
- **8 niveaux d'humeur** : excellent, happy, good, okay, neutral, sad, bad, angry
- **Données sur 365 jours** antérieurs pour simuler un historique

### Utilisation
```bash
python db_generator.py
```
Crée/Régénère le fichier `weatherApp.db` avec les données de test.

## 🔌 API Endpoints

L'application expose les routes suivantes via Express.js :

### Pages
- `GET /` - Page d'index (Position actuelle)
- `GET /all.html` - Page historique avec pagination
- `GET /stats.html` - Page statistiques
- `GET /map.html` - Page carte

### API Données
- `POST /api` - Créer un nouvel enregistrement de localisation + humeur
- `GET /api/getAll` - Récupérer tous les enregistrements avec pagination et tri
  - Paramètres : `page`, `limit`, `sort` (mood, city, temperature, defra, timestamp), `order` (ASC/DESC)
- `PUT /api/update/:id` - Mettre à jour un enregistrement
- `DELETE /api/delete/:id` - Supprimer un enregistrement

### API Météo
- `GET /weather/:lat/:long` - Récupérer les données météorologiques pour une localisation
  - Retourne : condition météo, température, indice de pollution (DEFRA, PM2.5), ville et pays (traduits)
  - Supporte JSON payload jusqu'à 1MB

## 🎨 Design Responsif

L'application utilise :
- **Bootstrap 5** pour une mise en page flexible et mobile-first
- **CSS3 personnalisé** pour les thèmes (clair/sombre)
- **Viewport meta** pour la compatibilité avec tous les appareils
- **Police Poppins** de Google Fonts pour une typographie moderne
- **Variables CSS** pour la gestion centralisée des couleurs et espacements

## 🔒 Sécurité

- **Validation des entrées** : Tri sécurisé avec liste blanche des colonnes
- **Prévention SQL Injection** : Utilisation de prepared statements
- **Gestion d'erreurs** : Réponses JSON appropriées pour tous les cas d'erreur
- **Variables d'environnement** : Clés API non stockées dans le code

## 👨‍💻 Auteur

Créé par **Léo Almy**

## 🚀 Déploiement

1. **Accédez à votre position actuelle**
   - Permettez l'accès à la géolocalisation
   - Sélectionnez votre humeur
   - Les données météorologiques et de pollution seront automatiquement récupérées

2. **Consultez l'historique**
   - Paginez à travers tous les enregistrements
   - Triez par colonne (humeur, ville, température, pollution)
   - Modifiez ou supprimez des enregistrements individuels

3. **Analysez les statistiques**
   - Visualisez les tendances temporelles
   - Explorez les corrélations météo-humeur
   - Identifiez les conditions préférées

4. **Explorez la carte**
   - Visualisez la distribution géographique des données
   - Cliquez sur les marqueurs pour plus de détails

### Avec PM2 (Production)
```bash
npm install -g pm2
pm2 start index.js --name weatherapp
pm2 save
pm2 startup
```

### Avec XAMPP/Apache
L'application s'exécute sur `http://localhost:3000/`

## 🔧 Dépannage

- **Les données ne s'affichent pas ?**
  - Vérifiez que `weatherApp.db` existe
  - Lancez `python db_generator.py` pour créer les données de test
  
- **Erreur API météo ?**
  - Vérifiez que `WEATHER_API_KEY` est défini dans `.env`
  - Testez sur [weatherapi.com](https://www.weatherapi.com/)
  
- **Port 3000 occupé ?**
  - Modifiez le port dans `index.js` ligne 14 (voir `app.listen(3000, ...)`)

## 🤝 Support & Contribution

Pour toute question, problème ou amélioration :
- Consultez les fichiers de configuration `.env`
- Vérifiez les logs de la console Node.js
- Modifiez `translations.json` pour ajouter d'autres langues

---

**Bon voyage météorologique ! 🌤️**
