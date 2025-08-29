# Inorganic Demand Calculator

A web-based calculator for estimating resource requirements for semantic index changes, Copilot expansion, and dataset indexing scenarios.

## Features

- **Semantic Index Change Calculator**: Calculate the impact of embedding model changes on user experience and system resources
- **Real-time Calculations**: Automatic updates for embedding ratios, chunking ratios, and total inorganic demand
- **Professional UI**: Built with Microsoft Fluent Design principles
- **Responsive Design**: Works on desktop and mobile devices

## Live Demo

[View the live application](https://yourusername.github.io/inorganic-demand-calculator)

## How to Use

### Semantic Index Change (User)
1. Enter the number of users affected
2. Select your environment (Production, Staging, Development, Test)
3. Choose the scenario type (Email Search, Document Retrieval, etc.)
4. Select current and new embedding models
5. Configure chunking parameters
6. Set buffer rate for capacity planning

The calculator will automatically compute:
- Index Size Per User
- Embedding Ratio
- Chunking Ratio
- **Total Inorganic Demand** (in GB)

### Formula
```
Total Inorganic Demand = Users × Index Size Per User × Embedding Ratio × Chunking Ratio × Buffer Rate
```

## Project Structure

```
├── index.html          # Main application page
├── styles.css          # CSS styling (Microsoft Fluent Design)
├── script.js           # JavaScript functionality
└── README.md           # Project documentation
```

## Technologies Used

- HTML5
- CSS3 (Flexbox, Grid)
- Vanilla JavaScript
- Font Awesome Icons
- Microsoft Fluent Design System

## Scenarios

### ✅ Semantic Index Change (User)
Fully implemented with comprehensive form fields and real-time calculations.

### 🚧 Copilot Expansion
Basic structure implemented - under development.

### 🚧 New Dataset Indexing
Basic structure implemented - under development.

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/inorganic-demand-calculator.git
```

2. Open `index.html` in your web browser

No server or build process required - it's a static web application!

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Contact

Created for resource planning and capacity estimation in enterprise environments.
