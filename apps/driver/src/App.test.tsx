import { render } from '@testing-library/react-native';
import App from './App';

describe('Ubber - Motorista', () => {
  it('deve renderizar a tela inicial do motorista com o título correto', () => {
    const { getByText } = render(<App />);
    expect(getByText('🚕 Ubber - Motorista')).toBeTruthy();
  });

  it('deve exibir a opção de aceitar corridas disponíveis', () => {
    const { getByText } = render(<App />);
    expect(getByText('Aceitar corridas disponíveis')).toBeTruthy();
  });
});