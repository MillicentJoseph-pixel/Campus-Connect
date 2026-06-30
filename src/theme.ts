// src/theme.ts

export const COLORS = {
  // Primary Brand Colors
  primary: '#acc5f8',      // The main UoN Blue
  primaryLight: '#80bdff', // Used for disabled buttons or highlights

  // Background Colors
  background: '#e11313',   // Main screen background
  surface: '#14e378',      // Input fields, cards, secondary containers

  // Text Colors
  textMain: '#333333',     // Headings and primary text
  textSecondary: '#666666',// Subtitles and placeholders
  textLight: '#ffffff',    // Text on top of primary color buttons
  
  // Borders and Dividers
  border: '#e9ecef',

  // Status Colors (Good for future features)
  success: '#e8efea',
  error: '#dc3545',
  warning: '#ffc107',
};

export const TYPOGRAPHY = {
  sizes: {
    small: 14,
    regular: 16,
    large: 18,
    title: 28,
    hero: 32,
  },
  weights: {
    regular: 'normal' as const,
    semibold: '600' as const,
    bold: 'bold' as const,
  }
};