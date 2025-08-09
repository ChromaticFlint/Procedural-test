// Tile types
const TileType = {
    EMPTY: 0,
    WALL: 1,
    FLOOR: 2,
    WATER: 3,
    GRASS: 4,
    STONE: 5,
    SAND: 6,
    DOOR: 7
};

// Use biome tile colors and names (will be overridden by biome-system.js)
let TileColors = {
    [TileType.EMPTY]: '#000000',    // Black
    [TileType.WALL]: '#8B4513',     // Brown
    [TileType.FLOOR]: '#D2B48C',    // Tan
    [TileType.WATER]: '#4169E1',    // Royal Blue
    [TileType.GRASS]: '#228B22',    // Forest Green
    [TileType.STONE]: '#696969',    // Dim Gray
    [TileType.SAND]: '#F4A460',     // Sandy Brown
    [TileType.DOOR]: '#8B0000'      // Dark Red
};

// Tile names for legend (will be overridden by biome-system.js)
let TileNames = {
    [TileType.EMPTY]: 'Empty',
    [TileType.WALL]: 'Wall',
    [TileType.FLOOR]: 'Floor',
    [TileType.WATER]: 'Water',
    [TileType.GRASS]: 'Grass',
    [TileType.STONE]: 'Stone',
    [TileType.SAND]: 'Sand',
    [TileType.DOOR]: 'Door'
};

// Seeded random number generator
class SeededRandom {
    constructor(seed) {
        this.seed = seed;
    }
    
    next() {
        this.seed = (this.seed * 9301 + 49297) % 233280;
        return this.seed / 233280;
    }
    
    nextInt(min, max) {
        return Math.floor(this.next() * (max - min + 1)) + min;
    }
    
    nextFloat(min = 0, max = 1) {
        return this.next() * (max - min) + min;
    }
}

// Map class
class TileMap {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.tiles = new Array(width);
        for (let x = 0; x < width; x++) {
            this.tiles[x] = new Array(height).fill(TileType.EMPTY);
        }
    }
    
    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return TileType.WALL; // Out of bounds is wall
        }
        return this.tiles[x][y];
    }
    
    setTile(x, y, tileType) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.tiles[x][y] = tileType;
        }
    }
    
    fill(tileType) {
        for (let x = 0; x < this.width; x++) {
            for (let y = 0; y < this.height; y++) {
                this.tiles[x][y] = tileType;
            }
        }
    }
    
    countNeighbors(x, y, tileType, radius = 1) {
        let count = 0;
        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                if (dx === 0 && dy === 0) continue;
                if (this.getTile(x + dx, y + dy) === tileType) {
                    count++;
                }
            }
        }
        return count;
    }
    
    clone() {
        const newMap = new TileMap(this.width, this.height);
        for (let x = 0; x < this.width; x++) {
            for (let y = 0; y < this.height; y++) {
                newMap.tiles[x][y] = this.tiles[x][y];
            }
        }
        return newMap;
    }
}

// Cellular Automata Generator
class CellularAutomataGenerator {
    static getParameters() {
        return [
            { name: 'wallProbability', label: 'Wall Probability', type: 'range', min: 0.1, max: 0.8, step: 0.05, default: 0.45 },
            { name: 'iterations', label: 'Iterations', type: 'number', min: 1, max: 20, default: 5 },
            { name: 'wallThreshold', label: 'Wall Threshold', type: 'number', min: 1, max: 8, default: 4 }
        ];
    }
    
    static generate(width, height, params, random) {
        const map = new TileMap(width, height);
        
        // Initialize with random noise
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                if (x === 0 || x === width - 1 || y === 0 || y === height - 1) {
                    map.setTile(x, y, TileType.WALL);
                } else {
                    const tile = random.next() < params.wallProbability ? TileType.WALL : TileType.FLOOR;
                    map.setTile(x, y, tile);
                }
            }
        }
        
        // Apply cellular automata rules
        for (let i = 0; i < params.iterations; i++) {
            const newMap = map.clone();
            for (let x = 1; x < width - 1; x++) {
                for (let y = 1; y < height - 1; y++) {
                    const wallCount = map.countNeighbors(x, y, TileType.WALL);
                    if (wallCount >= params.wallThreshold) {
                        newMap.setTile(x, y, TileType.WALL);
                    } else {
                        newMap.setTile(x, y, TileType.FLOOR);
                    }
                }
            }
            Object.assign(map, newMap);
        }
        
        // Add variety
        this.addVariety(map, random);
        
        return map;
    }
    
    static addVariety(map, random) {
        for (let x = 1; x < map.width - 1; x++) {
            for (let y = 1; y < map.height - 1; y++) {
                if (map.getTile(x, y) === TileType.FLOOR) {
                    const rand = random.next();
                    if (rand < 0.03) map.setTile(x, y, TileType.WATER);
                    else if (rand < 0.05) map.setTile(x, y, TileType.GRASS);
                    else if (rand < 0.06) map.setTile(x, y, TileType.SAND);
                }
            }
        }
    }
}

// Perlin Noise Generator (simplified)
class PerlinNoiseGenerator {
    static getParameters() {
        return [
            { name: 'scale', label: 'Noise Scale', type: 'range', min: 0.01, max: 0.2, step: 0.01, default: 0.05 },
            { name: 'waterLevel', label: 'Water Level', type: 'range', min: 0.1, max: 0.5, step: 0.05, default: 0.3 },
            { name: 'mountainLevel', label: 'Mountain Level', type: 'range', min: 0.6, max: 0.9, step: 0.05, default: 0.7 }
        ];
    }
    
    static generate(width, height, params, random) {
        const map = new TileMap(width, height);
        
        // Generate noise map
        const noise = this.generateNoise(width, height, params.scale, random);
        
        // Convert noise to tiles
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                const value = noise[x][y];
                let tile;
                
                if (value < params.waterLevel) {
                    tile = TileType.WATER;
                } else if (value < params.waterLevel + 0.1) {
                    tile = TileType.SAND;
                } else if (value < params.mountainLevel) {
                    tile = random.next() < 0.3 ? TileType.GRASS : TileType.FLOOR;
                } else {
                    tile = random.next() < 0.7 ? TileType.STONE : TileType.WALL;
                }
                
                map.setTile(x, y, tile);
            }
        }
        
        return map;
    }
    
    static generateNoise(width, height, scale, random) {
        const noise = new Array(width);
        for (let x = 0; x < width; x++) {
            noise[x] = new Array(height);
            for (let y = 0; y < height; y++) {
                // Simplified noise - in real implementation you'd use proper Perlin noise
                let value = 0;
                let amplitude = 1;
                let frequency = scale;
                
                for (let octave = 0; octave < 4; octave++) {
                    value += this.simpleNoise(x * frequency, y * frequency, random) * amplitude;
                    amplitude *= 0.5;
                    frequency *= 2;
                }
                
                noise[x][y] = (value + 1) / 2; // Normalize to 0-1
            }
        }
        return noise;
    }
    
    static simpleNoise(x, y, random) {
        // Very simple noise function - replace with proper Perlin noise for better results
        const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        return (n - Math.floor(n)) * 2 - 1;
    }
}

// Random Walk Generator
class RandomWalkGenerator {
    static getParameters() {
        return [
            { name: 'walkers', label: 'Number of Walkers', type: 'number', min: 1, max: 10, default: 3 },
            { name: 'steps', label: 'Steps per Walker', type: 'number', min: 100, max: 2000, default: 500 },
            { name: 'roomChance', label: 'Room Chance', type: 'range', min: 0, max: 0.1, step: 0.01, default: 0.02 }
        ];
    }
    
    static generate(width, height, params, random) {
        const map = new TileMap(width, height);
        map.fill(TileType.WALL);
        
        // Start walkers from center
        const centerX = Math.floor(width / 2);
        const centerY = Math.floor(height / 2);
        
        for (let w = 0; w < params.walkers; w++) {
            let x = centerX + random.nextInt(-5, 5);
            let y = centerY + random.nextInt(-5, 5);
            
            for (let step = 0; step < params.steps; step++) {
                // Carve out floor
                map.setTile(x, y, TileType.FLOOR);
                
                // Chance to create a small room
                if (random.next() < params.roomChance) {
                    this.createRoom(map, x, y, random);
                }
                
                // Move randomly
                const direction = random.nextInt(0, 3);
                switch (direction) {
                    case 0: x = Math.max(1, x - 1); break;
                    case 1: x = Math.min(width - 2, x + 1); break;
                    case 2: y = Math.max(1, y - 1); break;
                    case 3: y = Math.min(height - 2, y + 1); break;
                }
            }
        }
        
        // Add variety
        this.addVariety(map, random);
        
        return map;
    }
    
    static createRoom(map, centerX, centerY, random) {
        const roomSize = random.nextInt(3, 7);
        const startX = Math.max(1, centerX - Math.floor(roomSize / 2));
        const startY = Math.max(1, centerY - Math.floor(roomSize / 2));
        const endX = Math.min(map.width - 2, startX + roomSize);
        const endY = Math.min(map.height - 2, startY + roomSize);
        
        for (let x = startX; x < endX; x++) {
            for (let y = startY; y < endY; y++) {
                map.setTile(x, y, TileType.FLOOR);
            }
        }
    }
    
    static addVariety(map, random) {
        for (let x = 1; x < map.width - 1; x++) {
            for (let y = 1; y < map.height - 1; y++) {
                if (map.getTile(x, y) === TileType.FLOOR) {
                    const rand = random.next();
                    if (rand < 0.01) map.setTile(x, y, TileType.WATER);
                    else if (rand < 0.02) map.setTile(x, y, TileType.SAND);
                }
            }
        }
    }
}

// BSP Tree Generator
class BSPGenerator {
    static getParameters() {
        return [
            { name: 'minRoomSize', label: 'Min Room Size', type: 'number', min: 5, max: 15, default: 8 },
            { name: 'maxRoomSize', label: 'Max Room Size', type: 'number', min: 10, max: 25, default: 15 },
            { name: 'corridorWidth', label: 'Corridor Width', type: 'number', min: 1, max: 3, default: 1 }
        ];
    }

    static generate(width, height, params, random) {
        const map = new TileMap(width, height);
        map.fill(TileType.WALL);

        // Create root node
        const root = {
            x: 1,
            y: 1,
            width: width - 2,
            height: height - 2,
            left: null,
            right: null,
            room: null
        };

        // Split recursively
        this.split(root, params, random);

        // Create rooms
        this.createRooms(root, map, params, random);

        // Create corridors
        this.createCorridors(root, map, params);

        // Add doors
        this.addDoors(map, random);

        // Add variety
        this.addVariety(map, random);

        return map;
    }

    static split(node, params, random) {
        if (node.width < params.minRoomSize * 2 || node.height < params.minRoomSize * 2) {
            return;
        }

        const splitHorizontal = random.next() > 0.5;

        if (splitHorizontal && node.height >= params.minRoomSize * 2) {
            const splitY = random.nextInt(params.minRoomSize, node.height - params.minRoomSize);
            node.left = {
                x: node.x,
                y: node.y,
                width: node.width,
                height: splitY,
                left: null,
                right: null,
                room: null
            };
            node.right = {
                x: node.x,
                y: node.y + splitY,
                width: node.width,
                height: node.height - splitY,
                left: null,
                right: null,
                room: null
            };
        } else if (!splitHorizontal && node.width >= params.minRoomSize * 2) {
            const splitX = random.nextInt(params.minRoomSize, node.width - params.minRoomSize);
            node.left = {
                x: node.x,
                y: node.y,
                width: splitX,
                height: node.height,
                left: null,
                right: null,
                room: null
            };
            node.right = {
                x: node.x + splitX,
                y: node.y,
                width: node.width - splitX,
                height: node.height,
                left: null,
                right: null,
                room: null
            };
        }

        if (node.left) this.split(node.left, params, random);
        if (node.right) this.split(node.right, params, random);
    }

    static createRooms(node, map, params, random) {
        if (node.left || node.right) {
            if (node.left) this.createRooms(node.left, map, params, random);
            if (node.right) this.createRooms(node.right, map, params, random);
        } else {
            // Leaf node - create room
            const roomWidth = random.nextInt(params.minRoomSize, Math.min(params.maxRoomSize, node.width - 2));
            const roomHeight = random.nextInt(params.minRoomSize, Math.min(params.maxRoomSize, node.height - 2));
            const roomX = node.x + random.nextInt(1, node.width - roomWidth - 1);
            const roomY = node.y + random.nextInt(1, node.height - roomHeight - 1);

            node.room = { x: roomX, y: roomY, width: roomWidth, height: roomHeight };

            for (let x = roomX; x < roomX + roomWidth; x++) {
                for (let y = roomY; y < roomY + roomHeight; y++) {
                    map.setTile(x, y, TileType.FLOOR);
                }
            }
        }
    }

    static createCorridors(node, map, params) {
        if (node.left && node.right) {
            this.createCorridors(node.left, map, params);
            this.createCorridors(node.right, map, params);

            const leftRoom = this.getRandomRoom(node.left);
            const rightRoom = this.getRandomRoom(node.right);

            if (leftRoom && rightRoom) {
                this.connectRooms(leftRoom, rightRoom, map, params);
            }
        }
    }

    static getRandomRoom(node) {
        if (node.room) return node.room;
        if (node.left && node.right) {
            return Math.random() > 0.5 ? this.getRandomRoom(node.left) : this.getRandomRoom(node.right);
        }
        if (node.left) return this.getRandomRoom(node.left);
        if (node.right) return this.getRandomRoom(node.right);
        return null;
    }

    static connectRooms(room1, room2, map, params) {
        const x1 = room1.x + Math.floor(room1.width / 2);
        const y1 = room1.y + Math.floor(room1.height / 2);
        const x2 = room2.x + Math.floor(room2.width / 2);
        const y2 = room2.y + Math.floor(room2.height / 2);

        // Create L-shaped corridor
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
            for (let w = 0; w < params.corridorWidth; w++) {
                map.setTile(x, y1 + w, TileType.FLOOR);
            }
        }

        for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
            for (let w = 0; w < params.corridorWidth; w++) {
                map.setTile(x2 + w, y, TileType.FLOOR);
            }
        }
    }

    static addDoors(map, random) {
        for (let x = 1; x < map.width - 1; x++) {
            for (let y = 1; y < map.height - 1; y++) {
                if (map.getTile(x, y) === TileType.WALL) {
                    const floorCount = map.countNeighbors(x, y, TileType.FLOOR);
                    if (floorCount >= 2 && floorCount <= 3 && random.next() < 0.1) {
                        map.setTile(x, y, TileType.DOOR);
                    }
                }
            }
        }
    }

    static addVariety(map, random) {
        for (let x = 1; x < map.width - 1; x++) {
            for (let y = 1; y < map.height - 1; y++) {
                if (map.getTile(x, y) === TileType.FLOOR) {
                    const rand = random.next();
                    if (rand < 0.005) map.setTile(x, y, TileType.WATER);
                }
            }
        }
    }
}

// Generator registry
const Generators = {
    cellular: CellularAutomataGenerator,
    perlin: PerlinNoiseGenerator,
    randomWalk: RandomWalkGenerator,
    bsp: BSPGenerator
};

// Global variables
let currentMap = null;
let currentSeed = 0;
let generationTime = 0;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Wait for biome system to load
    setTimeout(() => {
        // Update tile colors and names from biome system
        if (typeof BiomeTileColors !== 'undefined') {
            TileColors = BiomeTileColors;
            TileNames = BiomeTileNames;
        }

        setupEventListeners();
        updateBiomeInfo();
        updateAlgorithmParameters();
        generateMap();
    }, 100);
});

function setupEventListeners() {
    // Biome change
    document.getElementById('biome').addEventListener('change', function() {
        updateBiomeInfo();
        updateAlgorithmParameters();
    });

    // Algorithm change
    document.getElementById('algorithm').addEventListener('change', updateAlgorithmParameters);

    // Tile size slider
    document.getElementById('tileSize').addEventListener('input', function() {
        document.getElementById('tileSizeValue').textContent = this.value;
        if (currentMap) {
            renderMap(currentMap);
        }
    });

    // Parameter changes
    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('param-input')) {
            updateParameterDisplay(e.target);
        }
    });
}

function updateBiomeInfo() {
    const biomeName = document.getElementById('biome').value;
    const biomeInfo = document.getElementById('biomeInfo');

    if (typeof biomeGenerator !== 'undefined') {
        const biome = biomeGenerator.getBiomeInfo(biomeName);
        if (biome) {
            biomeInfo.innerHTML = `
                <strong>${biome.name}</strong><br>
                ${biome.description}<br>
                <small>Preferred Algorithm: ${biome.preferredAlgorithm}</small>
            `;
            biomeInfo.style.borderLeft = `4px solid ${biome.color}`;

            // Update algorithm selection if set to auto
            const algorithmSelect = document.getElementById('algorithm');
            if (algorithmSelect.value === 'auto') {
                // Don't actually change the select value, but use preferred in generation
            }
        }
    }
}

function updateAlgorithmParameters() {
    let algorithm = document.getElementById('algorithm').value;

    // If auto, use biome's preferred algorithm
    if (algorithm === 'auto') {
        const biomeName = document.getElementById('biome').value;
        if (typeof biomeGenerator !== 'undefined') {
            const biome = biomeGenerator.getBiomeInfo(biomeName);
            if (biome) {
                algorithm = biome.preferredAlgorithm;
            }
        }
    }

    const generator = Generators[algorithm];
    if (!generator) return;

    const params = generator.getParameters();
    const container = document.getElementById('algorithmParams');

    container.innerHTML = '';

    // Add algorithm indicator
    const algorithmInfo = document.createElement('div');
    algorithmInfo.className = 'mb-2 p-2';
    algorithmInfo.style.background = '#f8f9fa';
    algorithmInfo.style.borderRadius = '3px';
    algorithmInfo.style.fontSize = '12px';
    algorithmInfo.innerHTML = `<strong>Using:</strong> ${algorithm}`;
    container.appendChild(algorithmInfo);

    params.forEach(param => {
        const formGroup = document.createElement('div');
        formGroup.className = 'form-group';

        const label = document.createElement('label');
        label.textContent = param.label + ':';
        label.setAttribute('for', param.name);

        const input = document.createElement('input');
        input.type = param.type;
        input.id = param.name;
        input.className = 'param-input';
        input.value = param.default;

        if (param.type === 'range') {
            input.min = param.min;
            input.max = param.max;
            input.step = param.step;

            const valueDisplay = document.createElement('div');
            valueDisplay.className = 'range-value';
            valueDisplay.innerHTML = `Current: <span id="${param.name}Value">${param.default}</span>`;

            formGroup.appendChild(label);
            formGroup.appendChild(input);
            formGroup.appendChild(valueDisplay);
        } else if (param.type === 'number') {
            input.min = param.min;
            input.max = param.max;

            formGroup.appendChild(label);
            formGroup.appendChild(input);
        }

        container.appendChild(formGroup);
    });
}

function updateParameterDisplay(input) {
    if (input.type === 'range') {
        const valueSpan = document.getElementById(input.id + 'Value');
        if (valueSpan) {
            valueSpan.textContent = input.value;
        }
    }
}

function randomSeed() {
    const seed = Math.floor(Math.random() * 1000000);
    document.getElementById('seed').value = seed;
}

function generateMap() {
    const startTime = performance.now();

    // Show loading
    document.getElementById('loading').style.display = 'block';
    document.getElementById('stats').style.display = 'none';

    // Get parameters
    const biomeName = document.getElementById('biome').value;
    let algorithm = document.getElementById('algorithm').value;
    const width = parseInt(document.getElementById('width').value);
    const height = parseInt(document.getElementById('height').value);
    let seed = parseInt(document.getElementById('seed').value);

    // Generate random seed if needed
    if (seed === 0) {
        seed = Math.floor(Math.random() * 1000000);
    }
    currentSeed = seed;

    // Set biome
    if (typeof biomeGenerator !== 'undefined') {
        biomeGenerator.setBiome(biomeName);

        // Use biome's preferred algorithm if auto
        if (algorithm === 'auto') {
            const biome = biomeGenerator.getCurrentBiome();
            algorithm = biome.preferredAlgorithm;
        }
    }

    // Get algorithm-specific parameters
    const generator = Generators[algorithm];
    const algorithmParams = {};
    const paramInputs = document.querySelectorAll('.param-input');

    paramInputs.forEach(input => {
        const value = input.type === 'range' ? parseFloat(input.value) : parseInt(input.value);
        algorithmParams[input.id] = value;
    });

    // Generate map
    setTimeout(() => {
        try {
            const random = new SeededRandom(seed);

            // Use biome generation if available
            if (typeof biomeGenerator !== 'undefined') {
                currentMap = biomeGenerator.generateBiomeMap(width, height, algorithmParams, random);
            } else {
                // Fallback to regular generation
                currentMap = generator.generate(width, height, algorithmParams, random);
            }

            // Render map
            renderMap(currentMap);

            // Update stats
            generationTime = Math.round(performance.now() - startTime);
            updateStats();

            // Update seed display
            document.getElementById('currentSeed').textContent = `Current Seed: ${seed}`;

        } catch (error) {
            console.error('Generation error:', error);
            alert('Error generating map: ' + error.message);
        } finally {
            document.getElementById('loading').style.display = 'none';
        }
    }, 50); // Small delay to show loading
}

function renderMap(map) {
    const canvas = document.getElementById('mapCanvas');
    const ctx = canvas.getContext('2d');
    const tileSize = parseInt(document.getElementById('tileSize').value);

    // Set canvas size
    canvas.width = map.width * tileSize;
    canvas.height = map.height * tileSize;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw tiles
    for (let x = 0; x < map.width; x++) {
        for (let y = 0; y < map.height; y++) {
            const tileType = map.getTile(x, y);
            ctx.fillStyle = TileColors[tileType];
            ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        }
    }

    // Update legend
    updateLegend(map);
}

function updateLegend(map) {
    const legend = document.getElementById('legend');
    const usedTiles = new Set();
    const tileCounts = {};

    // Find which tiles are used and count them
    for (let x = 0; x < map.width; x++) {
        for (let y = 0; y < map.height; y++) {
            const tile = map.getTile(x, y);
            usedTiles.add(tile);
            tileCounts[tile] = (tileCounts[tile] || 0) + 1;
        }
    }

    // Update tile count stat
    document.getElementById('statTileCount').textContent = usedTiles.size;

    // Create legend items
    legend.innerHTML = '';

    // Sort tiles by count (most common first)
    const sortedTiles = Array.from(usedTiles).sort((a, b) => tileCounts[b] - tileCounts[a]);

    sortedTiles.forEach(tileType => {
        const legendItem = document.createElement('div');
        legendItem.className = 'legend-item';

        const colorBox = document.createElement('div');
        colorBox.className = 'legend-color';
        colorBox.style.backgroundColor = TileColors[tileType];

        const count = tileCounts[tileType];
        const percentage = ((count / (map.width * map.height)) * 100).toFixed(1);

        const label = document.createElement('span');
        label.textContent = `${TileNames[tileType]} (${percentage}%)`;
        label.title = `${count} tiles`;

        legendItem.appendChild(colorBox);
        legendItem.appendChild(label);
        legend.appendChild(legendItem);
    });
}

function updateStats() {
    document.getElementById('statMapSize').textContent = `${currentMap.width} × ${currentMap.height}`;

    // Show biome and algorithm info
    const biomeName = document.getElementById('biome').value;
    let algorithmText = document.getElementById('algorithm').selectedOptions[0].text;

    if (typeof biomeGenerator !== 'undefined') {
        const biome = biomeGenerator.getCurrentBiome();
        algorithmText = `${biome.name} Biome (${algorithmText})`;
    }

    document.getElementById('statAlgorithm').textContent = algorithmText;
    document.getElementById('statTime').textContent = `${generationTime}ms`;
    document.getElementById('statSeed').textContent = currentSeed;
    document.getElementById('stats').style.display = 'block';
}

function exportMap() {
    if (!currentMap) {
        alert('No map to export! Generate a map first.');
        return;
    }

    const canvas = document.getElementById('mapCanvas');
    const link = document.createElement('a');
    link.download = `procedural-map-${currentSeed}.png`;
    link.href = canvas.toDataURL();
    link.click();
}
