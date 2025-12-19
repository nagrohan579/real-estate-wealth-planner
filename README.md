# RE Wealth Planner

A comprehensive Real Estate Wealth Planner application built with Next.js. This tool helps you calculate and visualize detailed cash flow projections for real estate investments, including loan strategies, property economics, and long-term financial planning.

## Features

- **Timeline & Goals Planning**: Set your investment duration and specify when you plan to purchase properties
- **Loan Strategy Calculator**: Configure bank tenure, target payoff years, interest rates, and down payment percentages
- **Property Economics**: Model property price growth, rent growth, and base values
- **One-Time & Misc Costs**: Account for registration fees, brokerage, furnishing, and maintenance costs
- **Detailed Yearly Breakdown**: View comprehensive cash flow analysis year by year
- **Portfolio Summary**: Get key metrics including cash breakeven point, peak monthly outflow, asset value, and net income

## Tech Stack

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **React Hooks** - Modern state management

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18 or higher)
- **npm** or **yarn** package manager

## Installation

1. Clone the repository or navigate to the project directory:
   ```bash
   cd real-estate-wealth-planner
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

### Development Mode

Start the development server:

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

Open your browser and navigate to the URL to start using the planner.

### Production Build

To create an optimized production build:

```bash
 npm run build
```

To start the production server:

```bash
npm start
```

## How to Use

1. **Set Timeline & Goals**: Enter the total duration of your investment plan and specify which years you plan to purchase properties (e.g., "0, 1, 2, 3, 4")

2. **Configure Loan Strategy**: 
   - Set the bank tenure (the loan term you commit to)
   - Set your target payoff years (how quickly you want to pay off the loan)
   - Enter interest rate and down payment percentage

3. **Define Property Economics**: 
   - Set base property price and rent
   - Configure expected annual growth rates for both price and rent

4. **Add One-Time & Misc Costs**: 
   - Registration fees percentage
   - Brokerage (in months of rent)
   - Furnishing costs
   - Monthly maintenance per property

5. **Run Calculation**: Click the "Run Calculation" button to generate your detailed financial projection

6. **Review Results**: 
   - Check the Portfolio Summary for key metrics
   - Scroll through the Yearly Breakdown to see detailed cash flows for each year
   - Identify when you'll reach cash breakeven (when rent covers all expenses)

## Project Structure

```
real-estate-wealth-planner/
├── app/
│   ├── layout.tsx      # Root layout with fonts and metadata
│   ├── page.tsx        # Main application component
│   └── globals.css     # Global styles and custom CSS
├── public/             # Static assets
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Notes

- All currency values are displayed in Indian Rupees (₹)
- Calculations assume monthly compounding for loan payments
- Property values and rents grow annually based on the specified growth rates
- The tool calculates both mandatory EMI payments and optional prepayments to meet your target payoff timeline
