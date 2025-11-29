class Tile {
    constructor(value, row, col) {
        this.value = value;
        this.row = row;
        this.col = col;
        this.merged = false;
    }
}

class Game {
    constructor() {
        this.size = 4;
        this.score = 0;
        this.board = this.createEmptyBoard();
        this.init();
    }

    createEmptyBoard() {
        return Array.from({ length: this.size }, () => Array(this.size).fill(null));
    }

    init() {
        this.score = 0;
        this.board = this.createEmptyBoard();
        this.addRandomTile();
        this.addRandomTile();
        UI.renderBoard(this.board, this.score);
    }

    addRandomTile() {
        const freeCells = [];

        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === null) freeCells.push({ r, c });
            }
        }

        if (!freeCells.length) return;

        const { r, c } = freeCells[Math.floor(Math.random() * freeCells.length)];
        this.board[r][c] = new Tile(Math.random() < 0.9 ? 2 : 4, r, c);
    }

     async move(dir) {
        const old = JSON.stringify(this.board);

        if (dir === "left") {
            await this.slideLeft();
        }

        else if (dir === "right") {
            this.flip();
            await this.slideLeft();
            this.flip();
        }

        else if (dir === "up") {
            this.rotate(false); 
            await this.slideLeft();
            this.rotate(true);    
        }

        else if (dir === "down") {
            this.rotate(true);    
            await this.slideLeft();
            this.rotate(false);  
        }

        
        if (JSON.stringify(this.board) !== old) {
            this.addRandomTile();
        }

        UI.renderBoard(this.board, this.score);

        if (!this.canMove()) {

            alert("Игра окончена!");
        }
    }

    async slideLeft() {
        for (let r = 0; r < this.size; r++) {
            let row = this.board[r].filter(tile => tile !== null);

            for (let i = 0; i < row.length - 1; i++) {
                if (row[i].value === row[i + 1].value && !row[i].merged && !row[i + 1].merged) {
                    row[i].value *= 2;
                    row[i].merged = true;
                    this.score += row[i].value;
                    row.splice(i + 1, 1);
                }
            }

            while (row.length < this.size) row.push(null);
            row.forEach(t => { if (t) t.merged = false; });

            this.board[r] = row;
        }

        await UI.delay(70);
    }

    rotate(clockwise = true) {
        const N = this.size;
        const newBoard = this.createEmptyBoard();

        for (let r = 0; r < N; r++) {
            for (let c = 0; c < N; c++) {
                if (clockwise) newBoard[c][N - 1 - r] = this.board[r][c];
                else newBoard[N - 1 - c][r] = this.board[r][c];
            }
        }

        this.board = newBoard;
    }

    flip() {
        for (let r = 0; r < this.size; r++) {
            this.board[r].reverse();
        }
    }

    canMove() {
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === null) return true;

                const val = this.board[r][c].value;

                if (r + 1 < this.size && this.board[r + 1][c] && this.board[r + 1][c].value === val) return true;
                if (c + 1 < this.size && this.board[r][c + 1] && this.board[r][c + 1].value === val) return true;
            }
        }
        return false;
    }
}

class UI {
    static boardEl = document.getElementById("board");
    static scoreEl = document.getElementById("score");

    static renderBoard(board, score) {
        this.boardEl.innerHTML = "";
        this.scoreEl.textContent = `Очки: ${score}`;

        for (let r = 0; r < board.length; r++) {
            for (let c = 0; c < board.length; c++) {
                const cell = board[r][c];

                if (cell === null) {
                    const empty = document.createElement("div");
                    empty.className = "cell";
                    this.boardEl.appendChild(empty);
                } else {
                    const tile = document.createElement("div");
                    tile.className = `tile tile-${cell.value} new`;
                    tile.textContent = cell.value;
                    this.boardEl.appendChild(tile);
                }
            }
        }
    }

    static delay(ms) {
        return new Promise(res => setTimeout(res, ms));
    }
}


const game = new Game();

document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") game.move("left");
    if (e.key === "ArrowRight") game.move("right");
    if (e.key === "ArrowUp") game.move("up");
    if (e.key === "ArrowDown") game.move("down");
});

document.getElementById("new-game").onclick = () => game.init();
