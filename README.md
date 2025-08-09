# 🗺️ Procedural Map Generator

A comprehensive web-based procedural generation system with multiple algorithms, biome support, and deterministic testing. Perfect for game development prototyping and procedural content creation.

![Procedural Generation Demo](https://img.shields.io/badge/Status-Active-brightgreen)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)
![HTML5](https://img.shields.io/badge/HTML5-Canvas-orange)

## ✨ Features

### 🎲 **Multiple Generation Algorithms**
- **Cellular Automata** - Organic cave systems and natural formations
- **Perlin Noise** - Realistic terrain and height maps
- **Random Walk** - Winding dungeon corridors and pathways
- **BSP Tree** - Structured room layouts and buildings

### 🌍 **Rich Biome System**
- **8 Unique Biomes**: Temperate, Arctic, Desert, Forest, Swamp, Volcanic, Underground, Mystical
- **Biome-Specific Characteristics**: Each biome has unique tile distributions and generation rules
- **Algorithm Preferences**: Biomes automatically select optimal generation algorithms
- **15+ Tile Types**: Walls, floors, water, ice, lava, crystals, mushrooms, and more

### 🧪 **Deterministic Testing**
- **Seed-Based Generation**: 100% reproducible results
- **Automated Test Suite**: Comprehensive validation of generation consistency
- **Biome Verification**: Tests ensure biomes have expected characteristics
- **Cross-Platform Consistency**: Same results across different environments

### 🎮 **Game Development Ready**
- **Unity Portable**: Core algorithms designed for easy Unity integration
- **Real-Time Generation**: Fast enough for runtime use
- **Export Functionality**: Save maps as PNG images
- **Parameter Control**: Fine-tune generation with interactive controls

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd Procedural-test
   ```

2. **Open in browser**
   ```bash
   # Simply open index.html in any modern web browser
   open index.html
   ```

3. **Start generating!**
   - Select a biome from the dropdown
   - Adjust parameters as needed
   - Click "Generate Map" to create unique terrain
   - Use seeds for reproducible results

## 🎯 Usage Examples

### Basic Generation
```javascript
// Generate a temperate forest using cellular automata
biomeGenerator.setBiome('forest');
const map = biomeGenerator.generateBiomeMap(100, 60, params, random);
```

### Custom Parameters
```javascript
// Arctic terrain with custom settings
const params = {
    wallProbability: 0.4,
    iterations: 6,
    wallThreshold: 4
};
const arcticMap = biomeGenerator.generateBiomeMap(80, 50, params, seededRandom);
```

### Testing
```javascript
// Run the complete test suite
runTests();

// Quick smoke test
quickTest();
```

## 🌍 Biome Characteristics

| Biome | Algorithm | Key Features | Unique Tiles |
|-------|-----------|--------------|--------------|
| 🌿 Temperate | Cellular | Balanced environment | Grass, Water |
| ❄️ Arctic | Perlin | Ice dominance, mountains | Ice, Stone |
| 🏜️ Desert | Perlin | Sand landscapes, minimal water | Sand, Stone |
| 🌲 Forest | Random Walk | Dense vegetation, clearings | Wood, Grass |
| 🐸 Swamp | Cellular | Wetlands, murky water | Swamp, Water |
| 🌋 Volcanic | Cellular | Lava flows, rocky terrain | Lava, Stone |
| ⛏️ Underground | BSP | Crystal caverns, metal veins | Crystal, Metal |
| ✨ Mystical | Random Walk | Magical realm, crystals | Crystal, Mushroom |

## 🔧 Technical Details

### Architecture
- **Modular Design**: Separate systems for generation, biomes, and testing
- **Seeded Random**: Deterministic generation using custom PRNG
- **Canvas Rendering**: Hardware-accelerated visualization
- **Parameter System**: Dynamic UI generation for algorithm controls

### File Structure
```
├── index.html              # Main application interface
├── procedural-generator.js  # Core generation algorithms
├── biome-system.js         # Biome definitions and logic
├── test-suite.js           # Automated testing framework
└── README.md              # This file
```

### Performance
- **Generation Speed**: ~10-50ms for typical maps (100x60)
- **Memory Usage**: Minimal, scales linearly with map size
- **Browser Support**: All modern browsers with Canvas support

## 🧪 Testing

The project includes a comprehensive test suite:

```javascript
// Run all tests
runTests();

// Test specific features
TestUtils.testDeterministicGeneration('cellular', 12345, 50, 30, params);
TestUtils.verifyBiomeTileDistribution('arctic', expectedTiles);
TestUtils.testSeedConsistency('forest', 54321);
```

## 🎮 Unity Integration

The core generation logic is designed for easy Unity porting:

1. Copy the algorithm classes to Unity
2. Replace `SeededRandom` with `UnityEngine.Random`
3. Use Unity's Tilemap system for 2D or GameObjects for 3D
4. Implement object pooling for performance

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📝 License

This project is open source and available under the MIT License.

## 🔮 Future Plans

- Wave Function Collapse algorithm
- Biome transition zones
- 3D height map generation
- Unity package export
- Multiplayer world streaming
- Advanced structure generation

---

**Built with ❤️ for game developers and procedural generation enthusiasts!**
