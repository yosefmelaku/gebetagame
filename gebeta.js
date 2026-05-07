class GebetaGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Game state
        this.board = [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]; // 12 pits, 4 seeds each
        this.currentPlayer = 1; // 1 or 2
        this.captured = { 1: 0, 2: 0 };
        this.gameOver = false;
        this.winner = null;
        
        // Board layout constants
        this.pitRadius = 50;
        this.pitSpacing = 120;
        this.boardMargin = 60;
        this.seedRadius = 6;
        
        // Calculate pit positions
        this.pitPositions = this.calculatePitPositions();
        this.storePositions = this.calculateStorePositions();
        
        // Bind events
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        
        // Initial draw
        this.draw();
    }
    
    calculatePitPositions() {
        const positions = [];
        const startX = this.boardMargin + this.pitRadius;
        const topRowY = this.boardMargin + this.pitRadius;
        const bottomRowY = this.canvas.height - this.boardMargin - this.pitRadius;
        
        // Player 2's row (top row, pits 6-11)
        for (let i = 0; i < 6; i++) {
            positions[11 - i] = {
                x: startX + i * this.pitSpacing,
                y: topRowY
            };
        }
        
        // Player 1's row (bottom row, pits 0-5)
        for (let i = 0; i < 6; i++) {
            positions[i] = {
                x: startX + i * this.pitSpacing,
                y: bottomRowY
            };
        }
        
        return positions;
    }
    
    calculateStorePositions() {
        const positions = [];
        const leftX = this.boardMargin / 2;
        const rightX = this.canvas.width - this.boardMargin / 2;
        const centerY = this.canvas.height / 2;
        
        positions[1] = { x: leftX, y: centerY };
        positions[2] = { x: rightX, y: centerY };
        
        return positions;
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw board background
        this.ctx.fillStyle = '#8b4513';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw pits and seeds
        for (let i = 0; i < 12; i++) {
            this.drawPit(i);
            this.drawSeeds(i);
        }
        
        // Draw captured stores
        this.drawStores();
        
        // Draw player indicators
        this.drawPlayerIndicators();
    }
    
    drawPit(pitIndex) {
        const pos = this.pitPositions[pitIndex];
        
        // Pit outline
        this.ctx.strokeStyle = '#654321';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, this.pitRadius, 0, 2 * Math.PI);
        this.ctx.stroke();
        
        // Pit fill
        this.ctx.fillStyle = '#5d4037';
        this.ctx.fill();
        
        // Highlight current player's pits
        if (!this.gameOver && this.canSelectPit(pitIndex)) {
            this.ctx.strokeStyle = this.currentPlayer === 1 ? '#e74c3c' : '#3498db';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
    }
    
    drawSeeds(pitIndex) {
        const seedCount = this.board[pitIndex];
        const pos = this.pitPositions[pitIndex];
        
        if (seedCount === 0) return;
        
        // Calculate seed positions in a circular pattern
        const seedPositions = this.calculateSeedPositions(pos.x, pos.y, seedCount);
        
        this.ctx.fillStyle = '#f39c12';
        this.ctx.strokeStyle = '#e67e22';
        this.ctx.lineWidth = 1;
        
        seedPositions.forEach(seedPos => {
            this.ctx.beginPath();
            this.ctx.arc(seedPos.x, seedPos.y, this.seedRadius, 0, 2 * Math.PI);
            this.ctx.fill();
            this.ctx.stroke();
        });
        
        // Draw seed count text
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(seedCount.toString(), pos.x, pos.y + 5);
    }
    
    calculateSeedPositions(centerX, centerY, seedCount) {
        const positions = [];
        const maxRadius = this.pitRadius - this.seedRadius - 5;
        
        if (seedCount === 1) {
            positions.push({ x: centerX, y: centerY });
        } else if (seedCount <= 8) {
            // Arrange in a circle
            for (let i = 0; i < seedCount; i++) {
                const angle = (2 * Math.PI * i) / seedCount;
                const radius = Math.min(maxRadius * 0.6, 20);
                positions.push({
                    x: centerX + Math.cos(angle) * radius,
                    y: centerY + Math.sin(angle) * radius
                });
            }
        } else {
            // For many seeds, arrange in concentric circles
            const innerCount = Math.min(6, seedCount);
            const outerCount = seedCount - innerCount;
            
            // Inner circle
            for (let i = 0; i < innerCount; i++) {
                const angle = (2 * Math.PI * i) / innerCount;
                const radius = 15;
                positions.push({
                    x: centerX + Math.cos(angle) * radius,
                    y: centerY + Math.sin(angle) * radius
                });
            }
            
            // Outer circle
            for (let i = 0; i < outerCount; i++) {
                const angle = (2 * Math.PI * i) / outerCount;
                const radius = 30;
                positions.push({
                    x: centerX + Math.cos(angle) * radius,
                    y: centerY + Math.sin(angle) * radius
                });
            }
        }
        
        return positions;
    }
    
    drawStores() {
        for (let player = 1; player <= 2; player++) {
            this.drawStore(player);
        }
    }
    
    drawStore(player) {
        const pos = this.storePositions[player];
        const storeRadius = this.pitRadius * 0.9;
        const count = this.captured[player];
        const playerColor = player === 1 ? '#e74c3c' : '#3498db';
        
        this.ctx.strokeStyle = playerColor;
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, storeRadius, 0, 2 * Math.PI);
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#5d4037';
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, storeRadius, 0, 2 * Math.PI);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.font = 'bold 18px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`Store ${player}`, pos.x, pos.y - 10);
        this.ctx.font = 'bold 22px Arial';
        this.ctx.fillText(count.toString(), pos.x, pos.y + 18);
    }
    
    drawPlayerIndicators() {
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        
        // Player 1 indicator (bottom)
        this.ctx.fillStyle = this.currentPlayer === 1 ? '#e74c3c' : '#7f8c8d';
        this.ctx.fillText('Player 1', this.canvas.width / 2, this.canvas.height - 40);
        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.fillText(`Captured: ${this.captured[1]}`, this.canvas.width / 2, this.canvas.height - 16);
        
        // Player 2 indicator (top)
        this.ctx.font = 'bold 20px Arial';
        this.ctx.fillStyle = this.currentPlayer === 2 ? '#3498db' : '#7f8c8d';
        this.ctx.fillText('Player 2', this.canvas.width / 2, 40);
        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.fillText(`Captured: ${this.captured[2]}`, this.canvas.width / 2, 64);
    }
    
    handleClick(event) {
        if (this.gameOver) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        // Find which pit was clicked
        const clickedPit = this.getPitFromCoordinates(x, y);
        
        if (clickedPit !== -1 && this.canSelectPit(clickedPit)) {
            this.makeMove(clickedPit);
        }
    }
    
    getPitFromCoordinates(x, y) {
        for (let i = 0; i < 12; i++) {
            const pos = this.pitPositions[i];
            const distance = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2);
            
            if (distance <= this.pitRadius) {
                return i;
            }
        }
        return -1;
    }
    
    canSelectPit(pitIndex) {
        if (this.gameOver || this.board[pitIndex] === 0) return false;
        
        // Player 1 can select pits 0-5, Player 2 can select pits 6-11
        if (this.currentPlayer === 1) {
            return pitIndex >= 0 && pitIndex <= 5;
        } else {
            return pitIndex >= 6 && pitIndex <= 11;
        }
    }
    
    makeMove(startPit) {
        let seeds = this.board[startPit];
        if (seeds === 0) return;
        
        // Empty the starting pit and begin sowing
        this.board[startPit] = 0;
        let currentPit = startPit;
        let continueSowing = true;
        
        while (continueSowing) {
            while (seeds > 0) {
                currentPit = (currentPit + 1) % 12;
                this.board[currentPit]++;
                seeds--;
            }
            
            // If the last seed landed in a hole that now has one seed, the pit was empty before this drop
            if (this.board[currentPit] === 1) {
                if (this.isOwnPit(currentPit)) {
                    const capturePit = this.getCapturePit(currentPit);
                    const capturedCount = this.board[capturePit];
                    if (capturedCount > 0) {
                        this.captured[this.currentPlayer] += capturedCount;
                        this.board[capturePit] = 0;
                    }
                }
                continueSowing = false;
            } else {
                // Continue sowing from the current pit
                seeds = this.board[currentPit];
                this.board[currentPit] = 0;
            }
        }
        
        if (this.checkGameEnd()) {
            this.endGame();
        } else {
            this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        }
        
        this.updateUI();
        this.draw();
    }
    
    isOwnPit(pitIndex) {
        if (this.currentPlayer === 1) {
            return pitIndex >= 0 && pitIndex <= 5;
        } else {
            return pitIndex >= 6 && pitIndex <= 11;
        }
    }
    
    getCapturePit(pitIndex) {
        return 11 - pitIndex;
    }
    
    checkGameEnd() {
        const player1Seeds = this.board.slice(0, 6).reduce((sum, seeds) => sum + seeds, 0);
        const player2Seeds = this.board.slice(6, 12).reduce((sum, seeds) => sum + seeds, 0);
        
        return player1Seeds === 0 || player2Seeds === 0;
    }
    
    endGame() {
        this.gameOver = true;
        
        const player1Seeds = this.board.slice(0, 6).reduce((sum, seeds) => sum + seeds, 0);
        const player2Seeds = this.board.slice(6, 12).reduce((sum, seeds) => sum + seeds, 0);
        
        if (player1Seeds > 0) {
            this.captured[1] += player1Seeds;
        }
        if (player2Seeds > 0) {
            this.captured[2] += player2Seeds;
        }
        
        // Clear the board at the end of the game
        this.board.fill(0);
        
        if (this.captured[1] > this.captured[2]) {
            this.winner = 1;
        } else if (this.captured[2] > this.captured[1]) {
            this.winner = 2;
        } else {
            this.winner = 0; // Tie
        }
    }
    
    updateUI() {
        const currentPlayerElement = document.getElementById('currentPlayer');
        const gameStatusElement = document.getElementById('gameStatus');
        const scoreBoardElement = document.getElementById('scoreBoard');
        
        scoreBoardElement.textContent = `Player 1 Captured: ${this.captured[1]}   |   Player 2 Captured: ${this.captured[2]}`;
        
        if (this.gameOver) {
            if (this.winner === 0) {
                currentPlayerElement.textContent = "Game Over - It's a Tie!";
                gameStatusElement.textContent = "Both players captured the same number of seeds.";
            } else {
                currentPlayerElement.textContent = `Game Over - Player ${this.winner} Wins!`;
                gameStatusElement.textContent = "Click 'New Game' to play again.";
            }
        } else {
            currentPlayerElement.textContent = `Player ${this.currentPlayer}'s Turn`;
            gameStatusElement.textContent = "Select a pit from your row and sow until your stones land in an empty hole.";
        }
    }
    
    resetGame() {
        this.board = [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
        this.currentPlayer = 1;
        this.captured = { 1: 0, 2: 0 };
        this.gameOver = false;
        this.winner = null;
        
        this.updateUI();
        this.draw();
    }
}

// Initialize the game when the page loads
let game;
window.addEventListener('load', () => {
    game = new GebetaGame();
});