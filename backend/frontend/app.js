// Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let autoRefreshInterval;

// Team information
const teamsData = {
    'CSK': { name: 'Chennai Super Kings', short_name: 'CSK', color: '#ffff3c', primary_color: '#005db9', captain: 'Ruturaj Gaikwad', coach: 'Stephen Fleming', home: 'M. A. Chidambaram Stadium', titles: 5 },
    'MI': { name: 'Mumbai Indians', short_name: 'MI', color: '#004ba0', primary_color: '#004ba0', captain: 'Hardik Pandya', coach: 'Mark Boucher', home: 'Wankhede Stadium', titles: 5 },
    'RCB': { name: 'Royal Challengers Bengaluru', short_name: 'RCB', color: '#000000', primary_color: '#ec1c24', captain: 'Faf du Plessis', coach: 'Andy Flower', home: 'M. Chinnaswamy Stadium', titles: 0 },
    'KKR': { name: 'Kolkata Knight Riders', short_name: 'KKR', color: '#3a225d', primary_color: '#3a225d', captain: 'Shreyas Iyer', coach: 'Chandrakant Pandit', home: 'Eden Gardens', titles: 3 },
    'DC': { name: 'Delhi Capitals', short_name: 'DC', color: '#00008b', primary_color: '#004da1', captain: 'Rishabh Pant', coach: 'Ricky Ponting', home: 'Arun Jaitley Stadium', titles: 0 },
    'SRH': { name: 'Sunrisers Hyderabad', short_name: 'SRH', color: '#ff822a', primary_color: '#ff822a', captain: 'Pat Cummins', coach: 'Daniel Vettori', home: 'Rajiv Gandhi Stadium', titles: 1 },
    'RR': { name: 'Rajasthan Royals', short_name: 'RR', color: '#ff6f61', primary_color: '#254aa5', captain: 'Sanju Samson', coach: 'Kumar Sangakkara', home: 'Sawai Mansingh Stadium', titles: 1 },
    'PBKS': { name: 'Punjab Kings', short_name: 'PBKS', color: '#ed1c24', primary_color: '#ed1c24', captain: 'Shikhar Dhawan', coach: 'Trevor Bayliss', home: 'PCA Stadium', titles: 0 },
    'GT': { name: 'Gujarat Titans', short_name: 'GT', color: '#1e2d5f', primary_color: '#1e2d5f', captain: 'Shubman Gill', coach: 'Ashish Nehra', home: 'Narendra Modi Stadium', titles: 1 },
    'LSG': { name: 'Lucknow Super Giants', short_name: 'LSG', color: '#a5e6ee', primary_color: '#00a6b9', captain: 'KL Rahul', coach: 'Justin Langer', home: 'BRSABV Ekana Stadium', titles: 0 }
};

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('IPL 2026 Dashboard Initializing...');
    
    // Check if backend is available
    checkAPIStatus();
    
    // Load all data
    loadAllData();
    
    // Set up auto-refresh every 10 seconds
    autoRefreshInterval = setInterval(loadAllData, 10000);
    
    // Smooth scrolling for navigation
    setupSmoothScrolling();
});

// Setup smooth scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Load all dashboard data
async function loadAllData() {
    try {
        await Promise.all([
            loadLiveMatches(),
            loadPointsTable(),
            loadTeams(),
            loadUpcomingMatches(),
            loadCompletedMatches()
        ]);
        
        updateLastUpdateTime();
    } catch (error) {
        console.error('Error loading data:', error);
        // Fallback to mock data if API fails
        loadMockData();
    }
}

// Check API status
async function checkAPIStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/teams`);
        const data = await response.json();
        
        const statusElement = document.getElementById('api-status');
        if (data.teams) {
            statusElement.className = 'badge bg-success';
            statusElement.textContent = 'API: Connected';
        } else {
            statusElement.className = 'badge bg-warning';
            statusElement.textContent = 'API: Limited';
        }
    } catch (error) {
        const statusElement = document.getElementById('api-status');
        statusElement.className = 'badge bg-danger';
        statusElement.textContent = 'API: Disconnected';
    }
}

// Load live matches
async function loadLiveMatches() {
    try {
        const response = await fetch(`${API_BASE_URL}/live`);
        const data = await response.json();
        
        displayLiveMatches(data.live_matches || []);
    } catch (error) {
        displayLiveMatches([]);
    }
}

// Display live matches
function displayLiveMatches(matches) {
    const container = document.getElementById('live-matches-container');
    
    if (!matches || matches.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="live-match-card text-center py-5">
                    <i class="fas fa-baseball-ball fa-3x mb-3 text-muted"></i>
                    <h4>No Live Matches Currently</h4>
                    <p class="text-muted">Check back during match hours (3:30 PM & 7:30 PM IST)</p>
                </div>
            </div>
        `;
        return;
    }
    
    let matchesHTML = '';
    
    matches.forEach(match => {
        const team1 = teamsData[match.team1] || { name: match.team1, short_name: match.team1, color: '#333', primary_color: '#555' };
        const team2 = teamsData[match.team2] || { name: match.team2, short_name: match.team2, color: '#333', primary_color: '#555' };
        const score = match.score || {};
        
        matchesHTML += `
            <div class="col-lg-6">
                <div class="live-match-card">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <div>
                            <span class="badge bg-danger">LIVE</span>
                            <span class="badge bg-secondary ms-2">${score.innings || 1}${score.innings === 1 ? 'st' : 'nd'} Innings</span>
                        </div>
                        <div class="text-end">
                            <small class="text-muted">${match.venue || 'TBD'}</small>
                            <div><small>Toss: ${match.toss || 'Not yet'}</small></div>
                        </div>
                    </div>
                    
                    <div class="team-info">
                        <div class="team-logo" style="background: linear-gradient(45deg, ${team1.color}, ${team1.primary_color});">
                            ${team1.short_name}
                        </div>
                        <div class="flex-grow-1">
                            <h5 class="mb-0">${team1.name}</h5>
                            <small class="text-muted">${match.score?.batting === match.team1 ? 'Batting' : 'Bowling'}</small>
                        </div>
                    </div>
                    
                    <div class="team-info">
                        <div class="team-logo" style="background: linear-gradient(45deg, ${team2.color}, ${team2.primary_color});">
                            ${team2.short_name}
                        </div>
                        <div class="flex-grow-1">
                            <h5 class="mb-0">${team2.name}</h5>
                            <small class="text-muted">${match.score?.batting === match.team2 ? 'Batting' : 'Bowling'}</small>
                        </div>
                    </div>
                    
                    <div class="score-display">
                        ${score.runs || 0}/${score.wickets || 0}
                        <div class="overs-info">
                            <small class="text-muted">${score.overs || 0}.${score.balls || 0} Overs</small>
                            ${score.target ? `<div><small>Target: ${score.target}</small></div>` : ''}
                        </div>
                    </div>
                    
                    <div class="match-info">
                        <div class="row text-center">
                            <div class="col-6">
                                <div class="stat-value">${score.crr || 0.0}</div>
                                <div class="stat-label">CRR</div>
                            </div>
                            <div class="col-6">
                                <div class="stat-value">${score.rrr || '--'}</div>
                                <div class="stat-label">RRR</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = matchesHTML;
}

// Load points table
async function loadPointsTable() {
    try {
        const response = await fetch(`${API_BASE_URL}/points-table`);
        const data = await response.json();
        displayPointsTable(data.table || []);
    } catch (error) {
        displayPointsTable(generateMockPointsTable());
    }
}

// Display points table
function displayPointsTable(table) {
    const tbody = document.getElementById('points-table-body');
    let tableHTML = '';
    
    table.forEach((team, index) => {
        const teamInfo = teamsData[team.team_id] || { short_name: team.team_name };
        
        tableHTML += `
            <tr>
                <td><strong>${index + 1}</strong></td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="team-logo-small me-2" style="background: linear-gradient(45deg, ${teamInfo.color || '#333'}, ${teamInfo.primary_color || '#555'});">
                            ${teamInfo.short_name}
                        </div>
                        <span>${team.team_name}</span>
                    </div>
                </td>
                <td>${team.matches || 0}</td>
                <td><span class="text-success fw-bold">${team.won || 0}</span></td>
                <td><span class="text-danger">${team.lost || 0}</span></td>
                <td><span class="fw-bold">${team.points || 0}</span></td>
                <td>
                    <span class="${(team.nrr || 0) >= 0 ? 'text-success' : 'text-danger'} fw-bold">
                        ${(team.nrr || 0) >= 0 ? '+' : ''}${(team.nrr || 0).toFixed(3)}
                    </span>
                </td>
                <td>${generateFormBadges()}</td>
            </tr>
        `;
    });
    
    tbody.innerHTML = tableHTML;
}

// Load teams
async function loadTeams() {
    try {
        const response = await fetch(`${API_BASE_URL}/teams`);
        const data = await response.json();
        displayTeams(data.teams || []);
    } catch (error) {
        displayTeams(Object.values(teamsData));
    }
}

// Display teams
function displayTeams(teams) {
    const container = document.getElementById('teams-container');
    let teamsHTML = '';
    
    teams.forEach(team => {
        teamsHTML += `
            <div class="col-md-6 col-lg-4 col-xl-3">
                <div class="team-card">
                    <div class="team-header">
                        <div class="team-logo-small" style="background: linear-gradient(45deg, ${team.color || '#333'}, ${team.primary_color || '#555'});">
                            ${team.short_name}
                        </div>
                        <div>
                            <h5 class="mb-0">${team.name}</h5>
                            <small class="text-muted">${team.captain || 'Captain'}</small>
                        </div>
                    </div>
                    
                    <div class="team-details">
                        <div class="mb-2">
                            <i class="fas fa-user-tie me-2 text-primary"></i>
                            <span>Coach: ${team.coach || 'TBD'}</span>
                        </div>
                        <div class="mb-2">
                            <i class="fas fa-map-marker-alt me-2 text-success"></i>
                            <span>Home: ${team.home || 'TBD'}</span>
                        </div>
                        <div class="mb-2">
                            <i class="fas fa-trophy me-2 text-warning"></i>
                            <span>Titles: ${team.titles || 0}</span>
                        </div>
                    </div>
                    
                    <button class="btn btn-sm btn-outline-light w-100 mt-2" onclick="viewTeamDetails('${team.id || team.short_name}')">
                        View Details
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = teamsHTML;
}

// Load upcoming matches
async function loadUpcomingMatches() {
    try {
        const response = await fetch(`${API_BASE_URL}/upcoming`);
        const data = await response.json();
        displayUpcomingMatches(data.matches || []);
    } catch (error) {
        displayUpcomingMatches(generateMockMatches());
    }
}

// Display upcoming matches
function displayUpcomingMatches(matches) {
    const container = document.getElementById('upcoming-matches-container');
    let matchesHTML = '';
    
    if (matches && matches.length > 0) {
        matches.slice(0, 6).forEach(match => {
            const team1 = teamsData[match.team1] || { short_name: match.team1 };
            const team2 = teamsData[match.team2] || { short_name: match.team2 };
            const matchDate = new Date(match.date + 'T' + match.time);
            
            matchesHTML += `
                <div class="col-md-6 col-lg-4">
                    <div class="match-card">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h6>${team1.short_name} vs ${team2.short_name}</h6>
                                <small class="text-muted">${matchDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</small>
                            </div>
                            <span class="badge bg-primary">${match.time || 'TBD'}</span>
                        </div>
                        <div class="mt-2">
                            <small><i class="fas fa-map-marker-alt me-1"></i> ${match.venue || 'TBD'}</small>
                        </div>
                    </div>
                </div>
            `;
        });
    } else {
        matchesHTML = '<div class="col-12 text-center py-3"><p>No upcoming matches scheduled</p></div>';
    }
    
    container.innerHTML = matchesHTML;
}

// Load completed matches
async function loadCompletedMatches() {
    try {
        const response = await fetch(`${API_BASE_URL}/completed`);
        const data = await response.json();
        displayCompletedMatches(data.matches || []);
    } catch (error) {
        displayCompletedMatches([]);
    }
}

// Display completed matches
function displayCompletedMatches(matches) {
    const container = document.getElementById('completed-matches-container');
    let matchesHTML = '';
    
    if (matches && matches.length > 0) {
        matches.slice(0, 4).forEach(match => {
            const team1 = teamsData[match.team1] || { short_name: match.team1 };
            const team2 = teamsData[match.team2] || { short_name: match.team2 };
            const winner = match.result ? match.result.split(' ')[0] : '';
            
            matchesHTML += `
                <div class="col-md-6 col-lg-3">
                    <div class="match-card completed">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h6>${team1.short_name} vs ${team2.short_name}</h6>
                                <small class="text-muted">${match.date}</small>
                            </div>
                            <span class="badge bg-secondary">Completed</span>
                        </div>
                        <div class="mt-2">
                            <p class="mb-1"><strong>${match.result || 'No result'}</strong></p>
                            <small class="text-muted">
                                ${match.toss ? `${match.toss} won toss` : ''}
                            </small>
                        </div>
                    </div>
                </div>
            `;
        });
    } else {
        matchesHTML = '<div class="col-12 text-center py-3"><p>No completed matches yet</p></div>';
    }
    
    container.innerHTML = matchesHTML;
}

// Generate form badges
function generateFormBadges() {
    const results = ['W', 'L', 'W', 'L', 'W'];
    return results.map(result => 
        `<span class="badge ${result === 'W' ? 'bg-success' : 'bg-danger'} me-1">${result}</span>`
    ).join('');
}

// Update last update time
function updateLastUpdateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour12: true, 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('last-update').textContent = timeString;
}

// View team details
function viewTeamDetails(teamId) {
    const team = teamsData[teamId];
    if (!team) return;
    
    const modalHTML = `
        <div class="modal fade" id="teamModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content bg-dark text-light">
                    <div class="modal-header border-secondary">
                        <h5 class="modal-title">${team.name}</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-4 text-center">
                                <div class="team-logo-large mb-3" style="background: linear-gradient(45deg, ${team.color}, ${team.primary_color}); width: 120px; height: 120px; margin: 0 auto; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: bold; color: white;">
                                    ${team.short_name}
                                </div>
                                <h4>${team.short_name}</h4>
                            </div>
                            <div class="col-md-8">
                                <div class="row">
                                    <div class="col-6 mb-2">
                                        <strong>Captain:</strong><br>${team.captain}
                                    </div>
                                    <div class="col-6 mb-2">
                                        <strong>Coach:</strong><br>${team.coach}
                                    </div>
                                    <div class="col-6 mb-2">
                                        <strong>Home Ground:</strong><br>${team.home}
                                    </div>
                                    <div class="col-6 mb-2">
                                        <strong>IPL Titles:</strong><br>${team.titles}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('teamModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('teamModal'));
    modal.show();
}

// Generate mock data for fallback
function generateMockPointsTable() {
    return Object.keys(teamsData).map((teamId, index) => ({
        team_id: teamId,
        team_name: teamsData[teamId].short_name,
        matches: Math.floor(Math.random() * 5) + 3,
        won: Math.floor(Math.random() * 4) + 2,
        lost: Math.floor(Math.random() * 3) + 1,
        points: (Math.floor(Math.random() * 4) + 2) * 2,
        nrr: Math.random() * 1.5
    }));
}

function generateMockMatches() {
    const teamIds = Object.keys(teamsData);
    const matches = [];
    
    for(let i = 0; i < 6; i++) {
        const team1 = teamIds[Math.floor(Math.random() * teamIds.length)];
        const team2 = teamIds.filter(t => t !== team1)[Math.floor(Math.random() * (teamIds.length-1))];
        
        matches.push({
            team1: team1,
            team2: team2,
            date: `2026-0${Math.floor(Math.random() * 2) + 3}-${Math.floor(Math.random() * 28) + 1}`,
            time: Math.random() > 0.5 ? '15:30' : '19:30',
            venue: teamsData[team1].home
        });
    }
    
    return matches;
}

// Load mock data as fallback
function loadMockData() {
    displayLiveMatches([]);
    displayPointsTable(generateMockPointsTable());
    displayTeams(Object.values(teamsData));
    displayUpcomingMatches(generateMockMatches());
    displayCompletedMatches([]);
    
    document.getElementById('api-status').className = 'badge bg-warning';
    document.getElementById('api-status').textContent = 'API: Using Mock Data';
}