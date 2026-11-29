import { render, screen, userEvent } from '@testing-library/react-native';
import { Platform } from 'react-native';

import { PickerField } from '@/components/reminders/picker-field';

const value = new Date(2026, 11, 23, 8, 0);

describe('PickerField', () => {
  it('shows the picker inline on iOS', async () => {
    await render(<PickerField mode="time" label="Time" value={value} onChange={jest.fn()} />);

    expect(screen.getByText(`time: ${value.toISOString()}`)).toBeOnTheScreen();
  });

  describe('on Android', () => {
    beforeEach(() => {
      jest.replaceProperty(Platform, 'OS', 'android');
    });

    it('shows the value as a button and opens the picker dialog only when tapped', async () => {
      const user = userEvent.setup();
      await render(<PickerField mode="time" label="Time" value={value} onChange={jest.fn()} />);

      expect(screen.queryByText(`time: ${value.toISOString()}`)).not.toBeOnTheScreen();

      await user.press(screen.getByRole('button', { name: /^Time: 8:00/ }));

      expect(screen.getByText(`time: ${value.toISOString()}`)).toBeOnTheScreen();
    });
  });
});
