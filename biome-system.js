// Biome System for Procedural Generation
// This system allows different biomes to have unique generation characteristics

// Extended tile types for biomes
const BiomeTileType = {
    ...TileType,
    ICE: 8,
    LAVA: 9,
    SWAMP: 10,
    CRYSTAL: 11,
    MUSHROOM: 12,
    BONE: 13,
    METAL: 14,
    WOOD: 15
};

// Extended tile colors
const BiomeTileColors = {
    ...TileColors,
    [BiomeTileType.ICE]: '#B0E0E6',      // Powder Blue
    [BiomeTileType.LAVA]: '#FF4500',     // Orange Red
    [BiomeTileType.SWAMP]: '#556B2F',    // Dark Olive Green
    [BiomeTileType.CRYSTAL]: '#9370DB',  // Medium Purple
    [BiomeTileType.MUSHROOM]: '#DDA0DD', // Plum
    [BiomeTileType.BONE]: '#F5F5DC',     // Beige
    [BiomeTileType.METAL]: '#708090',    // Slate Gray
    [BiomeTileType.WOOD]: '#8B4513'      // Saddle Brown
};

// Extended tile names
const BiomeTileNames = {
    ...TileNames,
    [BiomeTileType.ICE]: 'Ice',
    [BiomeTileType.LAVA]: 'Lava',
    [BiomeTileType.SWAMP]: 'Swamp',
    [BiomeTileType.CRYSTAL]: 'Crystal',
    [BiomeTileType.MUSHROOM]: 'Mushroom',
    [BiomeTileType.BONE]: 'Bone',
    [BiomeTileType.METAL]: 'Metal',
    [BiomeTileType.WOOD]: 'Wood'
};

// Biome definition class
class Biome {
    constructor(config) {
        this.name = config.name;
        this.description = config.description;
        this.preferredAlgorithm = config.preferredAlgorithm;
        this.algorithmModifiers = config.algorithmModifiers || {};
        this.tileProbabilities = config.tileProbabilities;
        this.specialRules = config.specialRules || [];
        this.color = config.color;
        this.rarity = config.rarity || 1.0; // How common this biome is
    }

    // Apply biome-specific modifications to algorithm parameters
    modifyAlgorithmParams(baseParams) {
        const modified = { ...baseParams };
        
        Object.keys(this.algorithmModifiers).forEach(param => {
            if (modified[param] !== undefined) {
                const modifier = this.algorithmModifiers[param];
                if (typeof modifier === 'function') {
                    modified[param] = modifier(modified[param]);
                } else {
                    modified[param] = modifier;
                }
            }
        });
        
        return modified;
    }

    // Get tile type based on biome probabilities
    getTileForBiome(baseTile, random) {
        // If base tile has specific biome replacement, use it
        if (this.tileProbabilities[baseTile]) {
            const probabilities = this.tileProbabilities[baseTile];
            const rand = random.next();
            let cumulative = 0;
            
            for (const [tileType, probability] of Object.entries(probabilities)) {
                cumulative += probability;
                if (rand < cumulative) {
                    return parseInt(tileType);
                }
            }
        }
        
        // Apply special rules
        for (const rule of this.specialRules) {
            const result = rule(baseTile, random);
            if (result !== null) {
                return result;
            }
        }
        
        return baseTile;
    }
}

// Biome definitions
const BiomeDefinitions = {
    temperate: new Biome({
        name: "Temperate",
        description: "Balanced environment with mixed vegetation",
        preferredAlgorithm: "cellular",
        algorithmModifiers: {
            wallProbability: 0.45,
            iterations: 5
        },
        tileProbabilities: {
            [TileType.FLOOR]: {
                [TileType.FLOOR]: 0.85,
                [TileType.GRASS]: 0.12,
                [TileType.WATER]: 0.03
            }
        },
        color: "#228B22"
    }),

    arctic: new Biome({
        name: "Arctic",
        description: "Frozen wasteland with ice and snow",
        preferredAlgorithm: "perlin",
        algorithmModifiers: {
            waterLevel: 0.2, // Less water, more ice
            mountainLevel: 0.8
        },
        tileProbabilities: {
            [TileType.FLOOR]: {
                [TileType.FLOOR]: 0.60,
                [BiomeTileType.ICE]: 0.35,
                [TileType.STONE]: 0.05
            },
            [TileType.WATER]: {
                [BiomeTileType.ICE]: 0.80,
                [TileType.WATER]: 0.20
            },
            [TileType.GRASS]: {
                [TileType.FLOOR]: 0.90,
                [BiomeTileType.ICE]: 0.10
            }
        },
        specialRules: [
            (baseTile, random) => {
                // Convert sand to ice in arctic
                if (baseTile === TileType.SAND) {
                    return BiomeTileType.ICE;
                }
                return null;
            }
        ],
        color: "#B0E0E6",
        rarity: 0.8
    }),

    desert: new Biome({
        name: "Desert",
        description: "Arid landscape dominated by sand and stone",
        preferredAlgorithm: "perlin",
        algorithmModifiers: {
            waterLevel: 0.1, // Very little water
            mountainLevel: 0.6
        },
        tileProbabilities: {
            [TileType.FLOOR]: {
                [TileType.SAND]: 0.70,
                [TileType.FLOOR]: 0.25,
                [TileType.STONE]: 0.05
            },
            [TileType.GRASS]: {
                [TileType.SAND]: 0.95,
                [TileType.FLOOR]: 0.05
            },
            [TileType.WATER]: {
                [TileType.SAND]: 0.60,
                [TileType.WATER]: 0.40
            }
        },
        color: "#F4A460",
        rarity: 0.9
    }),

    forest: new Biome({
        name: "Forest",
        description: "Dense woodland with abundant vegetation",
        preferredAlgorithm: "randomWalk",
        algorithmModifiers: {
            walkers: 2,
            roomChance: 0.01 // Fewer clearings
        },
        tileProbabilities: {
            [TileType.FLOOR]: {
                [TileType.GRASS]: 0.60,
                [TileType.FLOOR]: 0.30,
                [BiomeTileType.WOOD]: 0.08,
                [TileType.WATER]: 0.02
            },
            [TileType.WALL]: {
                [TileType.WALL]: 0.70,
                [BiomeTileType.WOOD]: 0.30
            }
        },
        color: "#228B22",
        rarity: 1.2
    }),

    swamp: new Biome({
        name: "Swamp",
        description: "Wetland with murky water and twisted vegetation",
        preferredAlgorithm: "cellular",
        algorithmModifiers: {
            wallProbability: 0.35, // More open areas
            wallThreshold: 3
        },
        tileProbabilities: {
            [TileType.FLOOR]: {
                [BiomeTileType.SWAMP]: 0.40,
                [TileType.WATER]: 0.35,
                [TileType.FLOOR]: 0.20,
                [TileType.GRASS]: 0.05
            },
            [TileType.WATER]: {
                [TileType.WATER]: 0.70,
                [BiomeTileType.SWAMP]: 0.30
            }
        },
        color: "#556B2F",
        rarity: 0.7
    }),

    volcanic: new Biome({
        name: "Volcanic",
        description: "Fiery landscape with lava and obsidian",
        preferredAlgorithm: "cellular",
        algorithmModifiers: {
            wallProbability: 0.55, // More rocky
            iterations: 6
        },
        tileProbabilities: {
            [TileType.FLOOR]: {
                [TileType.STONE]: 0.50,
                [TileType.FLOOR]: 0.35,
                [BiomeTileType.LAVA]: 0.15
            },
            [TileType.WATER]: {
                [BiomeTileType.LAVA]: 0.80,
                [TileType.STONE]: 0.20
            },
            [TileType.WALL]: {
                [TileType.WALL]: 0.60,
                [TileType.STONE]: 0.40
            }
        },
        specialRules: [
            (baseTile, random) => {
                // Grass burns away in volcanic areas
                if (baseTile === TileType.GRASS && random.next() < 0.8) {
                    return TileType.STONE;
                }
                return null;
            }
        ],
        color: "#FF4500",
        rarity: 0.5
    }),

    underground: new Biome({
        name: "Underground",
        description: "Deep caverns with crystals and metal veins",
        preferredAlgorithm: "bsp",
        algorithmModifiers: {
            minRoomSize: 6,
            maxRoomSize: 12,
            corridorWidth: 2
        },
        tileProbabilities: {
            [TileType.FLOOR]: {
                [TileType.FLOOR]: 0.75,
                [TileType.STONE]: 0.15,
                [BiomeTileType.CRYSTAL]: 0.05,
                [BiomeTileType.METAL]: 0.05
            },
            [TileType.WALL]: {
                [TileType.WALL]: 0.80,
                [TileType.STONE]: 0.15,
                [BiomeTileType.METAL]: 0.05
            }
        },
        color: "#708090",
        rarity: 0.6
    }),

    mystical: new Biome({
        name: "Mystical",
        description: "Magical realm with crystals and mushrooms",
        preferredAlgorithm: "randomWalk",
        algorithmModifiers: {
            walkers: 4,
            steps: 300,
            roomChance: 0.05
        },
        tileProbabilities: {
            [TileType.FLOOR]: {
                [TileType.FLOOR]: 0.50,
                [BiomeTileType.CRYSTAL]: 0.20,
                [BiomeTileType.MUSHROOM]: 0.20,
                [TileType.GRASS]: 0.10
            },
            [TileType.WATER]: {
                [TileType.WATER]: 0.60,
                [BiomeTileType.CRYSTAL]: 0.40
            }
        },
        color: "#9370DB",
        rarity: 0.3
    })
};

// Biome generator class
class BiomeGenerator {
    constructor() {
        this.currentBiome = BiomeDefinitions.temperate;
    }

    setBiome(biomeName) {
        if (BiomeDefinitions[biomeName]) {
            this.currentBiome = BiomeDefinitions[biomeName];
            return true;
        }
        return false;
    }

    getCurrentBiome() {
        return this.currentBiome;
    }

    getAllBiomes() {
        return Object.keys(BiomeDefinitions);
    }

    getBiomeInfo(biomeName) {
        return BiomeDefinitions[biomeName];
    }

    // Generate a map with biome characteristics
    generateBiomeMap(width, height, algorithmParams, random) {
        const algorithm = this.currentBiome.preferredAlgorithm;
        const generator = Generators[algorithm];
        
        // Apply biome modifications to parameters
        const modifiedParams = this.currentBiome.modifyAlgorithmParams(algorithmParams);
        
        // Generate base map
        const baseMap = generator.generate(width, height, modifiedParams, random);
        
        // Apply biome-specific tile transformations
        return this.applyBiomeTransformations(baseMap, random);
    }

    applyBiomeTransformations(map, random) {
        const biomeMap = map.clone();
        
        for (let x = 0; x < map.width; x++) {
            for (let y = 0; y < map.height; y++) {
                const originalTile = map.getTile(x, y);
                const biomeTile = this.currentBiome.getTileForBiome(originalTile, random);
                biomeMap.setTile(x, y, biomeTile);
            }
        }
        
        return biomeMap;
    }
}

// Global biome generator instance
const biomeGenerator = new BiomeGenerator();
