from flask import Flask, jsonify
from flask_cors import CORS
from data_fetcher import fetcher

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

@app.route('/')
def index():
    return jsonify({
        "message": "IPL 2026 Live Dashboard API",
        "endpoints": {
            "/api/live": "Get live matches",
            "/api/upcoming": "Get upcoming matches",
            "/api/completed": "Get completed matches",
            "/api/points-table": "Get points table",
            "/api/teams": "Get all teams",
            "/api/team/<team_id>": "Get specific team details"
        }
    })

@app.route('/api/live')
def get_live_matches():
    return jsonify(fetcher.get_live_matches())

@app.route('/api/upcoming')
def get_upcoming_matches():
    return jsonify(fetcher.get_upcoming_matches())

@app.route('/api/completed')
def get_completed_matches():
    return jsonify(fetcher.get_completed_matches())

@app.route('/api/points-table')
def get_points_table():
    return jsonify(fetcher.get_points_table())

@app.route('/api/teams')
def get_all_teams():
    return jsonify(fetcher.get_all_teams())

@app.route('/api/team/<team_id>')
def get_team_stats(team_id):
    return jsonify(fetcher.get_team_stats(team_id))

@app.route('/api/status')
def get_status():
    return jsonify({
        "status": "online",
        "last_update": fetcher.last_update.strftime("%Y-%m-%d %H:%M:%S"),
        "live_matches_count": len(fetcher.live_matches)
    })

if __name__ == '__main__':
    print("Starting IPL 2026 Live Dashboard API Server...")
    print("Server running on http://localhost:5000")
    app.run(debug=True, port=5000)