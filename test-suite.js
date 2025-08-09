// Deterministic Test Suite for Procedural Generation
// Ensures generation consistency and validates biome characteristics

class TestSuite {
    constructor() {
        this.tests = [];
        this.results = [];
    }

    // Add a test case
    addTest(name, testFunction) {
        this.tests.push({ name, testFunction });
    }

    // Run all tests
    async runAllTests() {
        console.log('🧪 Starting Procedural Generation Test Suite...');
        this.results = [];
        
        for (const test of this.tests) {
            try {
                console.log(`Running: ${test.name}`);
                const result = await test.testFunction();
                this.results.push({ name: test.name, passed: true, result });
                console.log(`✅ ${test.name} - PASSED`);
            } catch (error) {
                this.results.push({ name: test.name, passed: false, error: error.message });
                console.error(`❌ ${test.name} - FAILED: ${error.message}`);
            }
        }
        
        this.printSummary();
        return this.results;
    }

    printSummary() {
        const passed = this.results.filter(r => r.passed).length;
        const total = this.results.length;
        
        console.log('\n📊 Test Summary:');
        console.log(`Passed: ${passed}/${total}`);
        console.log(`Success Rate: ${((passed/total) * 100).toFixed(1)}%`);
        
        if (passed === total) {
            console.log('🎉 All tests passed!');
        } else {
            console.log('⚠️ Some tests failed. Check the logs above.');
        }
    }
}

// Test utilities
class TestUtils {
    // Generate a map with known parameters and verify consistency
    static testDeterministicGeneration(algorithm, seed, width, height, params) {
        const generator = Generators[algorithm];
        const random1 = new SeededRandom(seed);
        const random2 = new SeededRandom(seed);
        
        const map1 = generator.generate(width, height, params, random1);
        const map2 = generator.generate(width, height, params, random2);
        
        // Maps should be identical
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                if (map1.getTile(x, y) !== map2.getTile(x, y)) {
                    throw new Error(`Maps differ at (${x}, ${y}): ${map1.getTile(x, y)} vs ${map2.getTile(x, y)}`);
                }
            }
        }
        
        return { map1, map2 };
    }

    // Test biome characteristics
    static testBiomeCharacteristics(biomeName, seed, width, height) {
        biomeGenerator.setBiome(biomeName);
        const biome = biomeGenerator.getCurrentBiome();
        const random = new SeededRandom(seed);
        
        // Use biome's preferred algorithm
        const algorithm = biome.preferredAlgorithm;
        const generator = Generators[algorithm];
        const baseParams = generator.getParameters().reduce((acc, param) => {
            acc[param.name] = param.default;
            return acc;
        }, {});
        
        const map = biomeGenerator.generateBiomeMap(width, height, baseParams, random);
        
        // Count tile types
        const tileCounts = {};
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                const tile = map.getTile(x, y);
                tileCounts[tile] = (tileCounts[tile] || 0) + 1;
            }
        }
        
        return { map, tileCounts, biome };
    }

    // Verify that a biome has expected tile distributions
    static verifyBiomeTileDistribution(biomeName, expectedTiles, tolerance = 0.1) {
        const result = this.testBiomeCharacteristics(biomeName, 12345, 50, 50);
        const { tileCounts } = result;
        const totalTiles = 50 * 50;
        
        for (const [tileType, expectedPercentage] of Object.entries(expectedTiles)) {
            const actualCount = tileCounts[parseInt(tileType)] || 0;
            const actualPercentage = actualCount / totalTiles;
            const difference = Math.abs(actualPercentage - expectedPercentage);
            
            if (difference > tolerance) {
                throw new Error(
                    `${biomeName}: Tile ${tileType} expected ${(expectedPercentage*100).toFixed(1)}% ` +
                    `but got ${(actualPercentage*100).toFixed(1)}% (difference: ${(difference*100).toFixed(1)}%)`
                );
            }
        }
        
        return result;
    }

    // Test that the same seed produces the same result across multiple runs
    static testSeedConsistency(biomeName, seed, runs = 5) {
        const maps = [];
        
        for (let i = 0; i < runs; i++) {
            biomeGenerator.setBiome(biomeName);
            const biome = biomeGenerator.getCurrentBiome();
            const random = new SeededRandom(seed);
            
            const algorithm = biome.preferredAlgorithm;
            const generator = Generators[algorithm];
            const baseParams = generator.getParameters().reduce((acc, param) => {
                acc[param.name] = param.default;
                return acc;
            }, {});
            
            const map = biomeGenerator.generateBiomeMap(20, 20, baseParams, random);
            maps.push(map);
        }
        
        // All maps should be identical
        const referenceMap = maps[0];
        for (let i = 1; i < maps.length; i++) {
            for (let x = 0; x < 20; x++) {
                for (let y = 0; y < 20; y++) {
                    if (maps[i].getTile(x, y) !== referenceMap.getTile(x, y)) {
                        throw new Error(`Seed consistency failed: Run ${i} differs from reference at (${x}, ${y})`);
                    }
                }
            }
        }
        
        return maps;
    }

    // Generate a hash of a map for quick comparison
    static hashMap(map) {
        let hash = 0;
        for (let x = 0; x < map.width; x++) {
            for (let y = 0; y < map.height; y++) {
                const tile = map.getTile(x, y);
                hash = ((hash << 5) - hash + tile) & 0xffffffff;
            }
        }
        return hash;
    }
}

// Initialize test suite
const testSuite = new TestSuite();

// Add deterministic generation tests
testSuite.addTest('Cellular Automata Deterministic', () => {
    const params = { wallProbability: 0.45, iterations: 5, wallThreshold: 4 };
    return TestUtils.testDeterministicGeneration('cellular', 12345, 30, 20, params);
});

testSuite.addTest('Perlin Noise Deterministic', () => {
    const params = { scale: 0.05, waterLevel: 0.3, mountainLevel: 0.7 };
    return TestUtils.testDeterministicGeneration('perlin', 67890, 30, 20, params);
});

testSuite.addTest('Random Walk Deterministic', () => {
    const params = { walkers: 3, steps: 500, roomChance: 0.02 };
    return TestUtils.testDeterministicGeneration('randomWalk', 54321, 30, 20, params);
});

testSuite.addTest('BSP Tree Deterministic', () => {
    const params = { minRoomSize: 8, maxRoomSize: 15, corridorWidth: 1 };
    return TestUtils.testDeterministicGeneration('bsp', 98765, 30, 20, params);
});

// Add biome-specific tests
testSuite.addTest('Arctic Biome Characteristics', () => {
    return TestUtils.verifyBiomeTileDistribution('arctic', {
        [BiomeTileType.ICE]: 0.2,  // Expect at least 20% ice
        [TileType.WATER]: 0.05     // Expect some water
    }, 0.15);
});

testSuite.addTest('Desert Biome Characteristics', () => {
    return TestUtils.verifyBiomeTileDistribution('desert', {
        [TileType.SAND]: 0.3,      // Expect at least 30% sand
        [TileType.WATER]: 0.02     // Very little water
    }, 0.15);
});

testSuite.addTest('Forest Biome Characteristics', () => {
    return TestUtils.verifyBiomeTileDistribution('forest', {
        [TileType.GRASS]: 0.2,     // Expect at least 20% grass
        [BiomeTileType.WOOD]: 0.05 // Some wood
    }, 0.15);
});

testSuite.addTest('Volcanic Biome Characteristics', () => {
    return TestUtils.verifyBiomeTileDistribution('volcanic', {
        [TileType.STONE]: 0.2,     // Expect at least 20% stone
        [BiomeTileType.LAVA]: 0.05 // Some lava
    }, 0.15);
});

// Add seed consistency tests
testSuite.addTest('Temperate Biome Seed Consistency', () => {
    return TestUtils.testSeedConsistency('temperate', 11111);
});

testSuite.addTest('Arctic Biome Seed Consistency', () => {
    return TestUtils.testSeedConsistency('arctic', 22222);
});

testSuite.addTest('Desert Biome Seed Consistency', () => {
    return TestUtils.testSeedConsistency('desert', 33333);
});

// Add cross-biome comparison test
testSuite.addTest('Different Biomes Produce Different Results', () => {
    const seed = 55555;
    const temperateResult = TestUtils.testBiomeCharacteristics('temperate', seed, 20, 20);
    const arcticResult = TestUtils.testBiomeCharacteristics('arctic', seed, 20, 20);
    
    const temperateHash = TestUtils.hashMap(temperateResult.map);
    const arcticHash = TestUtils.hashMap(arcticResult.map);
    
    if (temperateHash === arcticHash) {
        throw new Error('Different biomes produced identical maps - biome system not working');
    }
    
    return { temperateHash, arcticHash };
});

// Add algorithm preference test
testSuite.addTest('Biomes Use Preferred Algorithms', () => {
    const biomes = biomeGenerator.getAllBiomes();
    const results = {};
    
    biomes.forEach(biomeName => {
        const biome = biomeGenerator.getBiomeInfo(biomeName);
        results[biomeName] = {
            preferredAlgorithm: biome.preferredAlgorithm,
            isValidAlgorithm: Generators.hasOwnProperty(biome.preferredAlgorithm)
        };
        
        if (!results[biomeName].isValidAlgorithm) {
            throw new Error(`Biome ${biomeName} has invalid preferred algorithm: ${biome.preferredAlgorithm}`);
        }
    });
    
    return results;
});

// Function to run tests from the UI
function runTests() {
    console.clear();
    return testSuite.runAllTests();
}

// Function to run a quick smoke test
function quickTest() {
    console.log('🚀 Running quick smoke test...');
    
    // Test each biome generates without errors
    const biomes = biomeGenerator.getAllBiomes();
    biomes.forEach(biomeName => {
        try {
            biomeGenerator.setBiome(biomeName);
            const biome = biomeGenerator.getCurrentBiome();
            const random = new SeededRandom(12345);
            
            const algorithm = biome.preferredAlgorithm;
            const generator = Generators[algorithm];
            const baseParams = generator.getParameters().reduce((acc, param) => {
                acc[param.name] = param.default;
                return acc;
            }, {});
            
            const map = biomeGenerator.generateBiomeMap(20, 20, baseParams, random);
            console.log(`✅ ${biomeName} biome generated successfully`);
        } catch (error) {
            console.error(`❌ ${biomeName} biome failed: ${error.message}`);
        }
    });
    
    console.log('🎉 Quick test completed!');
}
