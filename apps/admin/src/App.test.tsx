import { render } from '@testing-library/react-native';
import App from './App';

describe('Ubber - Administrador', () => {
  it('deve renderizar a tela inicial do administrador com o título correto', () => {
    const { getByText } = render(<App />);
    expect(getByText('⚙️ Ubber - Administrador')).toBeTruthy();
  });

  it('deve exibir a opção de gerenciar usuários, corridas e pagamentos', () => {
    const { getByText } = render(<App />);
    expect(getByText('Gerenciar usuários, corridas e pagamentos')).toBeTruthy();
  });
});