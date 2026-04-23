let canvas = document.getElementById("simulationCanvas");
let start_btn = document.getElementById("start");
let stop_btn = document.getElementById("stop");
let clear_btn = document.getElementById("clear");
let random_btn = document.getElementById("random");
let automaton = document.getElementById("automaton");
let grid_size = document.getElementById("gridSize");
let boundary = document.getElementById("boundary");
let birth_rules_btn = document.getElementById("birthRules");
let survival_rules_btn = document.getElementById("survivalRules");
let percent_random = document.getElementById("cellRandom");
let rule_id = document.getElementById("ruleId");
let random_rule = document.getElementById("IdButton");
let fps = document.getElementById("framePerSecond");
let step = document.getElementById("Step");

let generations = document.getElementById("generation");
let population = document.getElementById("population")
let grid_span = document.getElementById("gridSizeVal");
let rule_display = document.getElementById("ruleNotation");
let cell_random_val = document.getElementById("cellRandomVal");
let fps_val = document.getElementById("fpsVal");

canvas.addEventListener("click", toggle_cell);
start_btn.addEventListener("click", start_simulation);
stop_btn.addEventListener("click", stop_simulation);
clear_btn.addEventListener("click", clear_canvas);
random_btn.addEventListener("click", randomize);
automaton.addEventListener("change", change_rules);
grid_size.addEventListener("input", change_size);
boundary.addEventListener("change", change_boundary);
birth_rules_btn.addEventListener("click", change_birth);
survival_rules_btn.addEventListener("click", change_survival);
percent_random.addEventListener("input", change_percent);
rule_id.addEventListener("input", change_rule);
random_rule.addEventListener("click", gen_random_rule);
fps.addEventListener("input", change_fps);
step.addEventListener("click", move_step);
window.addEventListener("keydown", keybinds);

let birth = [5];
let survival = [2,3];
let grid = [];
let spans = [generations, population, grid_span, rule_display, cell_random_val, fps_val]

let numCellsWide = 0;
let numCellsTall = 0;
let cellSize = 0;
let simulationInterval = null;
let generationCount = 0;
let birth_rules = [
	[3],
	[3, 6],
	[2],
	[3, 6, 7, 8],
	[1, 3, 5, 7],
	[3],
	[3],
	[3],
	[5, 6, 7, 8],
	[4, 5, 6, 7, 8],
	[3, 6, 8],
	[3, 6],
	[3, 5, 7],
	[3, 5, 6, 7, 8],
	[3, 4]
];

let survival_rules = [
	[2, 3],
	[2, 3],
	[],
	[3, 4, 6, 7, 8],
	[1, 3, 5, 7],
	[0, 1, 2, 3, 4, 5, 6, 7, 8],
	[1, 2, 3, 4, 5],
	[1, 2, 3, 4],
	[4, 5, 6, 7, 8],
	[2, 3, 4, 5],
	[2, 4],
	[1, 2, 5],
	[1, 3, 5, 8],
	[5, 6, 7, 8],
	[3, 4]
];

let names = [
	"GoL", 
	"HighLife", 
	"Seeds", 
	"DayNight",
	"Replicator",
	"Life Without Death",
	"Maze",
	"Mazectric",
	"Majority",
	"Walled Cities",
	"Morley",
	"2x2",
	"Amoeba",
	"Diamoeba",
	"34 Life"
];

let edgeBehavior = "";
let ctx = canvas.getContext("2d");

let original = 0;;
function change_birth(e){
	stop_simulation(-1);
    if(e.target.classList.contains("rule-btn")){
		if (automaton.value != "custom"){
			automaton.value = "custom";
		}
        let value = parseInt(e.target.value);
        if(birth.includes(value)){
            birth.splice(birth.indexOf(value), 1);
            e.target.classList.remove("active");
        } 
		else {
            birth.push(value);
            e.target.classList.add("active");
        }
        let birth_sorted = birth.slice().sort();
        let survival_sorted = survival.slice().sort();
		birth = birth_sorted;
		survival = survival_sorted;
        changeSpanValue(3,  "B" + birth.join("") + "/S" + survival.join(""));
    }
}

function change_survival(e){
	stop_simulation(-1);
	if(e.target.classList.contains("rule-btn")){
		if (automaton.value != "custom"){
			automaton.value = "custom";
		}
		let value = parseInt(e.target.value);
		if(survival.includes(value)){
			survival.splice(survival.indexOf(value), 1);
			e.target.classList.remove("active");
		}
		else {
			survival.push(value);
			e.target.classList.add("active");
		}
		let birth_sorted = birth.slice().sort();
        let survival_sorted = survival.slice().sort();
		birth = birth_sorted;
		survival = survival_sorted;
        changeSpanValue(3,  "B" + birth.join("") + "/S" + survival.join(""));
	}
}

function changeSpanValue(index, value){
	spans[index].textContent = value;
}

function change_rules(e) {
	stop_simulation(1);
	let index = -1;
	for (let i = 0; i < names.length; i++){
		if (automaton.value == names[i]){
			index = i;
			i = names.length;
		}
	}
	if (index == -1){
		return;
	}
	else {
		no_active_buttons();
		birth = birth_rules[index];
		survival = survival_rules[index];
		for (let i = 0; i < birth.length; i++){
			let targetButton = document.querySelector(`#birthRules input[value="${birth[i]}"]`)
			targetButton.classList.add("active");
		}
		for (let i = 0; i < survival.length; i++){
			let targetButton = document.querySelector(`#survivalRules input[value="${survival[i]}"]`)
			targetButton.classList.add("active");
		}

		changeSpanValue(3, "B" + birth.join("") + "/S" + survival.join(""));
	}
}

function no_active_buttons(){
    for (let i = 0; i < 9; i++){
        let targetButton1 = document.querySelector(`#birthRules input[value="${i}"]`)
        let targetButton2 = document.querySelector(`#survivalRules input[value="${i}"]`)
        if (targetButton1) {
            targetButton1.classList.remove("active");
        }
        if (targetButton2) {
            targetButton2.classList.remove("active");
        }
		birth = []
		survival = []
		changeSpanValue(3, "B/S");
    }
}

function change_size() {
	stop_simulation(-1);
	grid = [];
	let value = grid_size.value
	
	cellSize = Math.floor(original / value);
	if (cellSize < 1) cellSize = 1;
	
	// Calculate actual number of cells that fit
	numCellsWide = Math.floor(original / cellSize);
	numCellsTall = Math.floor(numCellsWide/2);
	canvas.width = cellSize * numCellsWide;
	canvas.height = cellSize * numCellsTall;
	for (let i = 0; i < numCellsTall; i++){
		grid[i] = [];
		for (let j = 0; j < numCellsWide; j++){
			grid[i][j] = 0;
		}
	}
	changeSpanValue(2, value);
}

function defineCanvas(){
	canvas.width = canvas.clientWidth;
	canvas.height = canvas.clientHeight;
	original = canvas.width;
}

function toggle_cell(e) {
	let rect = canvas.getBoundingClientRect();
	
	let scaleX = canvas.width / rect.width;
	let scaleY = canvas.height / rect.height;
	
	let x = (e.clientX - rect.left) * scaleX;
	let y = (e.clientY - rect.top) * scaleY;
	
	let column = Math.floor(x / cellSize);
	let row = Math.floor(y / cellSize);
	
	if (row < 0 || row >= numCellsTall || column < 0 || column >= numCellsWide) return;
	grid[row][column] = 1 - grid[row][column];
	
	let left = column * cellSize;
	let top = row * cellSize;

	let populations = find_population();
	changeSpanValue(1, "Population: " + populations);

	drawGrid(grid);
}

function drawGrid(){
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = "#00bcd4";
	for (let i = 0; i < grid.length; i++){
		row = grid[i];
		for (let j = 0; j < row.length; j++){
			if (grid[i][j] == 1){
				ctx.fillRect(j * cellSize, i * cellSize, cellSize, cellSize);
			}
		}
	}
}
function randomize() {
	stop_simulation(-1);
	number = percent_random.value;
	for (let i = 0; i < grid.length; i++){
		for (let j = 0; j < grid[i].length; j++){
			grid[i][j] = Math.random() < (number/100) ? 1 : 0;
		}
	}
	let populations = find_population();
	changeSpanValue(1, "Population: " + populations);
	drawGrid(grid);
}

function updateGrid(oldGrid){
	let reference_grid = oldGrid.map(row => row.slice());
	for (let i = 0; i < oldGrid.length; i++){
		for (let j = 0; j < oldGrid[i].length; j++){
			let alive_neighbors = countNeighbors(i, j, reference_grid);
			if (reference_grid[i][j] == 0){
				if (birth.includes(alive_neighbors)){
					oldGrid[i][j] = 1;
				}
			}
			else{
				if (!(survival.includes(alive_neighbors))){
					oldGrid[i][j] = 0;
				}
			}
		}
	}
}

function countNeighbors(row, column, updateGrid) {
    let alive = 0;
    let rows = updateGrid.length;
    let cols = updateGrid[0].length;
    
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            if (i == 0 && j == 0) continue;
            let r = row + i;
            let c = column + j;
            
            if (edgeBehavior == "dead") {
                if (r < 0 || r >= rows || c < 0 || c >= cols) {
                    continue;
                }
            } 
            else if (edgeBehavior == "wrap-horizontal") {
                if (r < 0 || r >= rows) continue;
                c = (c + cols) % cols;
            } 
            else if (edgeBehavior == "wrap-vertical") {
                if (c < 0 || c >= cols) continue;
                r = (r + rows) % rows;
            } 
            else if (edgeBehavior == "torus") {
                r = (r + rows) % rows;
                c = (c + cols) % cols;
            }
            
            if (updateGrid[r][c] == 1) alive++;
        }
    }
    return alive;
}

function start_simulation() {
    if (simulationInterval) return;
    
    simulationInterval = setInterval(() => {
        updateGrid(grid);
        drawGrid();
        
        generationCount++;
        let populations = find_population();
        
        changeSpanValue(0, "Generation: " + generationCount);
        changeSpanValue(1, "Population: " + populations);
    }, parseInt(1000/parseInt(fps.value)));
}

function stop_simulation(num) {
	if (simulationInterval){
		clearInterval(simulationInterval);
		simulationInterval = null;
	}
	if (num != -1){
		changeSpanValue(0, "Generation: " + generationCount);
		changeSpanValue(1, "Population: " + find_population());
	}
	else{
		changeSpanValue(0, "Generation: 0");
		generationCount = 0;
		changeSpanValue(1, "Population: " + find_population());
	}
}

function clear_canvas() {
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	for (let i = 0; i < grid.length; i++){
		for (let j = 0; j < grid[i].length; j++){
			grid[i][j] = 0;
		}
	}
	stop_simulation(-1);
	changeSpanValue(0, "Generation: 0");
	changeSpanValue(1, "Population: 0");
}
function change_boundary() {
	edgeBehavior = boundary.value;
	changeSpanValue(0, "Generation: 0");
	changeSpanValue(1, "Population: 0");
	stop_simulation(-1);
}

function find_population(){
	let sum = 0;
	for (let i = 0; i < grid.length; i++){
		for (let j = 0; j < grid[i].length; j++){
			sum += grid[i][j]
		}
	}
	return sum;
}

function change_percent(){
	changeSpanValue(4, percent_random.value + "%");
}

// Function generated using claude sonnet 4.5 to convert number into binary
function change_rule(){
    let id = parseInt(rule_id.value);

    if (isNaN(id)) {
        document.getElementById("debug").textContent = "Debug: ";
        return;
    }
	
	if (id < 0 || id > 262143){
		id = 0;
	}
    let binary_18_bit = id.toString(2).padStart(18, '0');

    no_active_buttons();
    automaton.value = "custom"; // Set dropdown to custom
    
    birth = [];
    survival = [];

    for (let i = 0; i <= 8; i++) {
        if ((id >> i) & 1) {
            survival.push(i);
        }
        if ((id >> (i + 9)) & 1) {
            birth.push(i);
        }
    }
	
    for (let i = 0; i < birth.length; i++){
        let targetButton = document.querySelector(`#birthRules input[value="${birth[i]}"]`);
        if (targetButton) targetButton.classList.add("active");
    }

    for (let i = 0; i < survival.length; i++){
        let targetButton = document.querySelector(`#survivalRules input[value="${survival[i]}"]`);
        if (targetButton) targetButton.classList.add("active");
    }

    changeSpanValue(3, "B" + birth.join("") + "/S" + survival.join(""));
}

function gen_random_rule(){
	const result = Math.floor(Math.random() * 262144);
	rule_id.value = String(result);
	change_rule();
}

function change_fps(){
	stop_simulation(2);
	changeSpanValue(5, parseInt(fps.value));
}

function move_step(){
	stop_simulation(3);
	updateGrid(grid);
	drawGrid();
        
	generationCount++;
    let populations = find_population();
        
    changeSpanValue(0, "Generation: " + generationCount);
    changeSpanValue(1, "Population: " + populations);
}

// Window Event Listener and checking key press from W3schools
function keybinds(e){
	if (e.code === "Space") {
        simulationInterval ? stop_simulation(11) : start_simulation();
    }
    if (e.key === "c") clear_canvas();
    if (e.key === "r") randomize();
    if (e.key === "s") move_step(); // The function we discussed earlier
}
defineCanvas();
change_size();
change_boundary();