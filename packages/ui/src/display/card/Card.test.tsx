import { StyleSheet, Text, type ViewProps } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { DESIGN_SHADOWS, DESIGN_TOKENS, lightTheme } from '@/core/theme/theme.constants';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';
import { CARD_FEEL } from './card.constants';

describe('Card', () => {
  it('lays a CardAction at the end of the header, beside the title, composed or as the `action` shorthand', async () => {
    await render(
      <Card>
        <CardHeader testID="header">
          <CardTitle>Order #20417</CardTitle>
          <CardAction>
            <Text>On its way</Text>
          </CardAction>
        </CardHeader>
      </Card>
    );
    expect(StyleSheet.flatten(screen.getByTestId('header').props.style)).toMatchObject({ flexDirection: 'row' });
    await render(<Card title="Order #20417" action={<Text>On its way</Text>} />);
    expect(screen.getByRole('heading', { name: 'Order #20417' })).toBeTruthy();
    expect(screen.getByText('On its way')).toBeTruthy();
  });

  it('groups a heading, text and actions', async () => {
    await render(
      <Card testID="card">
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Billed yearly</CardDescription>
        </CardHeader>
        <CardContent />
        <CardFooter />
      </Card>
    );
    expect(screen.getByRole('heading', { name: 'Plan' })).toBeTruthy();
    expect(screen.getByText('Billed yearly')).toBeTruthy();
    expect(StyleSheet.flatten(screen.getByTestId('card').props.style)).toMatchObject({
      borderRadius: DESIGN_TOKENS.brand.radius?.lg,
      borderColor: lightTheme.colors.border,
    });
  });

  it("draws composed parts in the Card's theme", async () => {
    await render(
      <Card theme={{ colors: { text: '#123456', textSecondary: '#654321' } }}>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Billed yearly</CardDescription>
        </CardHeader>
      </Card>
    );
    expect(StyleSheet.flatten(screen.getByText('Plan').props.style)).toMatchObject({ color: '#123456' });
    expect(StyleSheet.flatten(screen.getByText('Billed yearly').props.style)).toMatchObject({ color: '#654321' });
  });

  it('fills the iOS card with the surface, inside the hairline every design draws', async () => {
    await render(<Card testID="card" design="ios" />);
    expect(StyleSheet.flatten(screen.getByTestId('card').props.style)).toMatchObject({
      borderWidth: StyleSheet.hairlineWidth,
      backgroundColor: lightTheme.colors.surface,
    });
  });

  it("casts the theme's shadow for its level, and the `shadow` prop picks another", async () => {
    const { rerender } = await render(<Card testID="card" />);
    expect(StyleSheet.flatten(screen.getByTestId('card').props.style).boxShadow).toBe(DESIGN_SHADOWS.brand.xs);
    await rerender(<Card testID="card" shadow="lg" theme={{ shadows: { lg: '0px 2px 4px red' } }} />);
    expect(StyleSheet.flatten(screen.getByTestId('card').props.style).boxShadow).toBe('0px 2px 4px red');
  });

  it('draws the bloom in its bottom end corner only when asked, hidden from screen readers and touches', async () => {
    const { rerender } = await render(<Card testID="card" title="Plan" />);
    const plain = screen.getByTestId('card').children.length;
    await rerender(<Card testID="card" title="Plan" bloom theme={{ colors: { primaryMuted: '#FDE9E3' } }} />);
    const { children } = screen.getByTestId('card');
    expect(children).toHaveLength(plain + 2);
    const disc = children[0] as unknown as { props: ViewProps };
    expect(disc.props['aria-hidden']).toBe(true);
    const style = StyleSheet.flatten(disc.props.style);
    expect(style).toMatchObject({ position: 'absolute', pointerEvents: 'none', backgroundColor: '#FDE9E3' });
    expect(style?.end).toBe(style?.bottom);
  });

  it('is a button with onPress, and rises on hover', async () => {
    const onPress = jest.fn();
    await render(<Card testID="card" onPress={onPress} aria-label="Pro plan" />);
    const card = screen.getByRole('button', { name: 'Pro plan' });
    await fireEvent.press(card);
    expect(onPress).toHaveBeenCalled();
    await fireEvent(card, 'hoverIn');
    expect(StyleSheet.flatten(screen.getByTestId('card').props.style)).toMatchObject({
      boxShadow: DESIGN_SHADOWS.brand.md,
      transform: [{ translateY: -CARD_FEEL.rise }, { scale: 1 + CARD_FEEL.lift }],
    });
  });

  it('ignores presses when disabled', async () => {
    const onPress = jest.fn();
    await render(<Card onPress={onPress} disabled aria-label="Plan" />);
    await fireEvent.press(screen.getByRole('button', { name: 'Plan' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Card shorthand', () => {
  it('draws its title, description, body and footer from props', async () => {
    await render(
      <Card title="Plan" description="Billed monthly" footer={<Text>Upgrade</Text>}>
        <Text>Body</Text>
      </Card>
    );
    expect(screen.getByRole('heading', { name: 'Plan' })).toBeTruthy();
    expect(screen.getByText('Billed monthly')).toBeTruthy();
    expect(screen.getByText('Body')).toBeTruthy();
    expect(screen.getByText('Upgrade')).toBeTruthy();
  });
});

describe('Card with href', () => {
  it('is one link to its address', async () => {
    await render(
      <Card href="/orders/42">
        <Text>Order 42</Text>
      </Card>
    );
    expect(screen.getByRole('link')).toBeTruthy();
  });
});
