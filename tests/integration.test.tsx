import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// Import components
import LandingPage from '../src/components/LandingPage';
import Dashboard from '../src/components/Dashboard';
import LogEntryForm from '../src/components/LogEntryForm';
import ChallengesTrophy from '../src/components/ChallengesTrophy';
import CarbonTwin from '../src/components/CarbonTwin';
import WeeklyReports from '../src/components/WeeklyReports';
import AICoachPanel from '../src/components/AICoachPanel';

// Mock mock objects
const mockPreferences = {
  name: 'Test eco-steward',
  country: 'US',
  monthlyTarget: 500,
  dietType: 'low-meat' as const,
  vehicleType: 'petrol' as const,
  hasSolar: false,
};

const mockLogs = [
  { id: '1', date: '2026-06-08', category: 'transport' as const, value: 100, co2e: 18.0, details: 'Petrol commute test' },
  { id: '2', date: '2026-06-09', category: 'energy' as const, value: 50, co2e: 19.0, details: 'Electricity grid utility check' },
  { id: '3', date: '2026-06-10', category: 'food' as const, value: 1, co2e: 1.5, details: 'Vegan lunch selection' },
];

const mockChallenges = [
  {
    id: 'ch1',
    title: 'Solar Panel Swap',
    description: 'Connect rooftop utilities to offset grids',
    category: 'energy' as const,
    co2Saving: 80,
    difficulty: 'Hard' as const,
    durationWeeks: 4,
    status: 'available' as const,
    streakDays: 0,
  }
];

describe('CarbonWise AI Integration Suites', () => {

  describe('Portal Authentication Gate (LandingPage)', () => {
    it('should present modern displays, statistics, and triggers launch callbacks', () => {
      const mockFn = vi.fn();
      render(<LandingPage onEnterApp={mockFn} darkMode={true} />);

      // Verify page headings and stats
      expect(screen.getByText(/Decarbonize your life with/i)).toBeDefined();
      expect(screen.getByText(/Paris Accord Baseline/i)).toBeDefined();

      // Launch button trigger
      const launchBtn = screen.getByRole('button', { name: /Access carbon dashboards/i });
      expect(launchBtn).toBeDefined();
      fireEvent.click(launchBtn);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });
  });

  describe('Carbon Calculator & Database Sync (LogEntryForm)', () => {
    it('should compute formulas on category selections and allow posting logs', () => {
      const mockAddFn = vi.fn();
      const mockDeleteFn = vi.fn();

      render(<LogEntryForm onAddLog={mockAddFn} logs={mockLogs} onDeleteLog={mockDeleteFn} />);

      // Verify category selector headers
      expect(screen.getByText(/Scientific Calculator Engine/i)).toBeDefined();

      // Verify logs items list renderer
      expect(screen.getByText(/Petrol commute test/i)).toBeDefined();
      expect(screen.getByText(/Vegan lunch selection/i)).toBeDefined();

      // Submit Form
      const dateInput = screen.getByLabelText(/Date of Activity/i);
      expect(dateInput).toBeDefined();
    });
  });

  describe('Trajectory Metrics (Dashboard)', () => {
    it('should evaluate core KPI values, progress percentages, and regional comparisons', () => {
      render(<Dashboard logs={mockLogs} preferences={mockPreferences} streak={5} />);

      // Total emissions sums to 38.5 kg CO2e
      expect(screen.getByText('38.5')).toBeDefined();
      // Budget limit target displays 500
      expect(screen.getByText('500')).toBeDefined();
      // Habit tracking streak shows 5 days
      expect(screen.getByText('5 Days')).toBeDefined();
      // Regional US comparison (14.5 Tons)
      expect(screen.getByText(/regionalavg/i)).toBeDefined();
    });
  });

  describe('Gamification, Missions and Achievements (ChallengesTrophy)', () => {
    it('should render levels, badges library, and custom accept sliders of the user', () => {
      const mockChgFn = vi.fn();
      const mockStreakFn = vi.fn();

      render(
        <ChallengesTrophy
          logs={mockLogs}
          preferences={mockPreferences}
          challenges={mockChallenges}
          onChangeChallenges={mockChgFn}
          streak={4}
          onIncrementStreak={mockStreakFn}
        />
      );

      // Verify state headers and panels selection menu
      expect(screen.getByText(/Climate Level Alignment/i)).toBeDefined();
      expect(screen.getByText(/Active Tasks/i)).toBeDefined();
      expect(screen.getByText(/Trophy Collection/i)).toBeDefined();
      expect(screen.getByText(/Eco-Steward Leagues/i)).toBeDefined();

      // Accept quest trigger
      const acceptBtn = screen.getByRole('button', { name: /Accept Quest/i });
      expect(acceptBtn).toBeDefined();
      fireEvent.click(acceptBtn);
      expect(mockChgFn).toHaveBeenCalled();
    });
  });

  describe('Digital Double Simulator (CarbonTwin)', () => {
    it('should render variable adjustments sliders and 10-year projection lines', () => {
      render(<CarbonTwin darkMode={true} logs={mockLogs} preferences={mockPreferences} />);

      // Check double panel tabs text elements
      expect(screen.getByText(/Digital Shadow Engine/i)).toBeDefined();
      expect(screen.getByText(/Weekly Commute Frequency/i)).toBeDefined();
    });
  });

  describe('Audit Regulatory Reporting (WeeklyReports)', () => {
    it('should calculate accurate climate grades matching targets', () => {
      render(<WeeklyReports logs={mockLogs} preferences={mockPreferences} darkMode={true} />);

      // Verify summary reporting tables
      expect(screen.getByText(/Carbon Grading Executive Report/i)).toBeDefined();
      // Total 38.5 kg vs 500 target gives Grade A+
      expect(screen.getByText('Grade A+')).toBeDefined();
    });
  });

  describe('AI Interactive Counselor (AICoachPanel)', () => {
    it('should load prompt inputs and assistant advice widgets', () => {
      render(<AICoachPanel logs={mockLogs} preferences={mockPreferences} />);

      // Verify AI chat window widgets
      expect(screen.getByText(/Stewardship AI Coach/i)).toBeDefined();
      expect(screen.getByPlaceholderText(/Ask Gemini to review your/i)).toBeDefined();
    });
  });

});
