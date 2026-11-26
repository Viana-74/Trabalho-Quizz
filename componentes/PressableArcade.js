import { Pressable } from 'react-native';

// Itens interativos afundam visualmente sem alterar o tamanho reservado no layout.
export default function PressableArcade({ children, onPressIn, onPressOut, style, ...props }) {
  return (
    <Pressable
      {...props}
      onPressIn={(evento) => onPressIn?.(evento)}
      onPressOut={(evento) => onPressOut?.(evento)}
      style={(estado) => [
        typeof style === 'function' ? style(estado) : style,
        estado.pressed && { opacity: 0.92, transform: [{ scale: 0.975 }] },
      ]}
    >
      {children}
    </Pressable>
  );
}
