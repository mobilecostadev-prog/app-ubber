import { render } from '@testing-library/react-native';
import App from './App';

describe('Ubber - Passageiro', () => {
  it('deve renderizar a tela inicial do passageiro com o título correto', () => {
    const { getByText } = render(<App />);
    expect(getByText('🚗 Ubber - Passageiro')).toBeTruthy();
  });

  it('deve exibir a opção de solicitar corrida', () => {
    const { getByText } = render(<App />);
    expect(getByText('Solicitar corrida')).toBeTruthy();
  });
});