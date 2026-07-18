import React from 'react';
import { render, screen } from '@testing-library/react';
import FloatingActionButton from '../FloatingActionButton';

describe('FloatingActionButton Component', () => {
  test('renders Create a New Trip text', () => {
    render(<FloatingActionButton />);

    expect(screen.getByText('Create a New Trip')).toBeInTheDocument();
    expect(screen.getByText('+')).toBeInTheDocument();
  });
});
