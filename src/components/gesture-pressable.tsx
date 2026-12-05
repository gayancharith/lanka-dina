import { cssInterop } from 'nativewind';
import { Pressable } from 'react-native-gesture-handler';

// React Native's Pressable takes the touch from an enclosing gesture-handler pan (the month swipe).
export const GesturePressable = cssInterop(Pressable, { className: 'style' });
