import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import { FaqAccordion } from './FaqAccordion';

describe('FaqAccordion component', () => {
  const title = 'What is title';
  const content = 'title is a a sequence of words which defines overall meaning of the text';
  beforeEach(() => {
    render(<FaqAccordion title={title} content={content} />);
  });

  it('should render the FaqAccordion title', () => {
    expect(screen.getByText(title)).toBeInTheDocument();
  });

  it('should not show the content initially', () => {
    const contentElement = screen.queryByText(content);
    expect(contentElement).not.toBeVisible();
  });

  it('should show plus icon initially', () => {
    expect(screen.getByRole('presentation')).toHaveAttribute('src', '/icons/circle-plus.svg');
  });

  it('should show minus icon after clicking to expand', () => {
    fireEvent.click(screen.getByRole('button', { name: title }));
    expect(screen.getByRole('presentation')).toHaveAttribute('src', '/icons/circle-minus.svg');
  });

  it('should show the content after expanding', () => {
    fireEvent.click(screen.getByRole('button', { name: title }));
    expect(screen.getByText(content)).toBeVisible();
  });

  it('supports keyboard toggling and announces expanded state', async () => {
    const user = userEvent.setup();
    const question = screen.getByRole('button', { name: title });

    expect(question).toHaveAttribute('aria-expanded', 'false');

    act(() => question.focus());
    await user.keyboard('{Enter}');
    expect(question).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(content)).toBeVisible();

    await user.keyboard(' ');
    expect(question).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText(content)).not.toBeVisible();
  });

  it('allows several answers to stay open at once and uses unique panel IDs', async () => {
    const user = userEvent.setup();
    render(
      <>
        <FaqAccordion title="First question" content="First answer" />
        <FaqAccordion title="Second question" content="Second answer" />
      </>
    );

    const firstQuestion = screen.getByRole('button', { name: 'First question' });
    const secondQuestion = screen.getByRole('button', { name: 'Second question' });
    const panelIds = [firstQuestion, secondQuestion].map((question) => question.getAttribute('aria-controls'));

    expect(new Set(panelIds).size).toBe(2);
    panelIds.forEach((panelId) => {
      expect(document.getElementById(panelId!)).toHaveAttribute('role', 'region');
    });

    await user.click(firstQuestion);
    await user.click(secondQuestion);

    expect(firstQuestion).toHaveAttribute('aria-expanded', 'true');
    expect(secondQuestion).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('First answer')).toBeVisible();
    expect(screen.getByText('Second answer')).toBeVisible();
  });
});
