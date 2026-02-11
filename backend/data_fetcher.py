import json
import random
import time
from datetime import datetime, timedelta
import schedule
import threading

class IPLDataFetcher:
    def __init__(self):
        self.teams = self.load_teams()
        self.matches = self.generate_season_matches()
        self.live_matches = []
        self.points_table = self.initialize_points_table()
        self.last_update = datetime.now()
        
    def load_teams(self):
        with open('teams.json', 'r') as f:
            data = json.load(f)
        return data['teams']
    
    def generate_season_matches(self):
        matches = []
        team_ids = [team['id'] for team in self.teams]
        
        # Generate round-robin matches
        match_id = 1
        start_date = datetime(2026, 3, 23)
        
        for i in range(len(team_ids)):
            for j in range(i + 1, len(team_ids)):
                # Home match
                match_date = start_date + timedelta(days=len(matches))
                matches.append({
                    "match_id": match_id,
                    "team1": team_ids[i],
                    "team2": team_ids[j],
                    "date": match_date.strftime("%Y-%m-%d"),
                    "time": "19:30",
                    "venue": self.get_team_homeground(team_ids[i]),
                    "status": "upcoming",
                    "result": "",
                    "toss": "",
                    "score": {}
                })
                match_id += 1
                
                # Away match
                match_date = start_date + timedelta(days=len(matches))
                matches.append({
                    "match_id": match_id,
                    "team1": team_ids[j],
                    "team2": team_ids[i],
                    "date": match_date.strftime("%Y-%m-%d"),
                    "time": "15:30",
                    "venue": self.get_team_homeground(team_ids[j]),
                    "status": "upcoming",
                    "result": "",
                    "toss": "",
                    "score": {}
                })
                match_id += 1
        
        return matches
    
    def get_team_homeground(self, team_id):
        for team in self.teams:
            if team['id'] == team_id:
                return team['home_ground']
        return "Unknown Venue"
    
    def initialize_points_table(self):
        table = []
        for team in self.teams:
            table.append({
                "team_id": team['id'],
                "team_name": team['short_name'],
                "matches": 0,
                "won": 0,
                "lost": 0,
                "points": 0,
                "nrr": 0.0
            })
        return table
    
    def simulate_live_match(self):
        """Simulate live match data"""
        if len(self.live_matches) < 2:  # Max 2 live matches
            # Find upcoming match to start
            for match in self.matches:
                if match['status'] == 'upcoming':
                    # Randomly start some matches
                    if random.random() < 0.3:  # 30% chance to start
                        match['status'] = 'live'
                        match['toss'] = random.choice([match['team1'], match['team2']])
                        match['toss_decision'] = random.choice(['bat', 'field'])
                        
                        # Initialize score
                        batting_first = match['toss'] if match['toss_decision'] == 'bat' else \
                                      (match['team2'] if match['team1'] == match['toss'] else match['team1'])
                        batting_second = match['team2'] if batting_first == match['team1'] else match['team1']
                        
                        match['score'] = {
                            "batting": batting_first,
                            "bowling": batting_second,
                            "innings": 1,
                            "overs": random.randint(5, 15),
                            "balls": random.randint(0, 5),
                            "runs": random.randint(60, 180),
                            "wickets": random.randint(0, 7),
                            "target": 0,
                            "crr": round(random.uniform(6.5, 12.5), 1),
                            "rrr": 0.0
                        }
                        
                        self.live_matches.append(match)
                        break
        
        # Update live matches
        for match in self.live_matches:
            if match['status'] == 'live':
                # Update score
                if random.random() < 0.7:  # 70% chance to add runs each update
                    runs_to_add = random.choice([0, 1, 2, 3, 4, 6])
                    match['score']['runs'] += runs_to_add
                    
                    if runs_to_add == 0 and random.random() < 0.1:  # 10% chance of wicket
                        match['score']['wickets'] = min(match['score']['wickets'] + 1, 10)
                    
                    # Update balls
                    match['score']['balls'] += 1
                    if match['score']['balls'] >= 6:
                        match['score']['balls'] = 0
                        match['score']['overs'] += 1
                
                # Update CRR
                total_balls = match['score']['overs'] * 6 + match['score']['balls']
                if total_balls > 0:
                    match['score']['crr'] = round((match['score']['runs'] / total_balls) * 6, 2)
                
                # Check if innings should end
                if match['score']['wickets'] >= 10 or match['score']['overs'] >= 20:
                    if match['score'].get('innings', 1) == 1:
                        # Switch innings
                        match['score']['innings'] = 2
                        match['score']['target'] = match['score']['runs'] + 1
                        match['score']['batting'], match['score']['bowling'] = \
                            match['score']['bowling'], match['score']['batting']
                        match['score']['runs'] = 0
                        match['score']['wickets'] = 0
                        match['score']['overs'] = 0
                        match['score']['balls'] = 0
                    else:
                        # Match completed
                        if match['score']['runs'] >= match['score']['target']:
                            winner = match['score']['batting']
                        else:
                            winner = match['score']['bowling']
                        
                        match['status'] = 'completed'
                        match['result'] = f"{winner} won by {abs(match['score']['target'] - 1 - match['score']['runs'])} runs" \
                                         if winner == match['score']['batting'] else \
                                         f"{winner} won by {10 - match['score']['wickets']} wickets"
                        
                        # Update points table
                        self.update_points_table(match, winner)
    
    def update_points_table(self, match, winner):
        loser = match['team2'] if match['team1'] == winner else match['team1']
        
        for team in self.points_table:
            if team['team_id'] == winner:
                team['matches'] += 1
                team['won'] += 1
                team['points'] += 2
                team['nrr'] += random.uniform(0.1, 0.5)  # Simulate NRR change
            elif team['team_id'] == loser:
                team['matches'] += 1
                team['lost'] += 1
                team['nrr'] -= random.uniform(0.1, 0.3)
    
    def get_team_details(self, team_id):
        for team in self.teams:
            if team['id'] == team_id:
                return team
        return None
    
    def get_live_matches(self):
        return {
            "live_matches": self.live_matches,
            "last_update": self.last_update.strftime("%Y-%m-%d %H:%M:%S")
        }
    
    def get_upcoming_matches(self):
        upcoming = [m for m in self.matches if m['status'] == 'upcoming']
        return {"matches": upcoming[:10]}
    
    def get_completed_matches(self):
        completed = [m for m in self.matches if m['status'] == 'completed']
        return {"matches": completed[:5]}
    
    def get_points_table(self):
        # Sort by points, then NRR
        sorted_table = sorted(self.points_table, 
                            key=lambda x: (x['points'], x['nrr']), 
                            reverse=True)
        return {"table": sorted_table}
    
    def get_all_teams(self):
        return {"teams": self.teams}
    
    def get_team_stats(self, team_id):
        team_info = self.get_team_details(team_id)
        if not team_info:
            return {"error": "Team not found"}
        
        # Calculate team stats
        matches_played = sum(1 for m in self.matches 
                           if m['status'] == 'completed' and 
                           (m['team1'] == team_id or m['team2'] == team_id))
        matches_won = sum(1 for m in self.matches 
                         if m['status'] == 'completed' and 
                         m.get('result', '').startswith(team_id))
        
        return {
            "team_info": team_info,
            "stats": {
                "matches_played": matches_played,
                "matches_won": matches_won,
                "win_percentage": round((matches_won / matches_played * 100) if matches_played > 0 else 0, 2)
            }
        }

# Global fetcher instance
fetcher = IPLDataFetcher()

def run_scheduler():
    while True:
        schedule.run_pending()
        time.sleep(1)

# Schedule updates
schedule.every(10).seconds.do(fetcher.simulate_live_match)
schedule.every(30).seconds.do(lambda: setattr(fetcher, 'last_update', datetime.now()))

# Start scheduler in background thread
scheduler_thread = threading.Thread(target=run_scheduler, daemon=True)
scheduler_thread.start()