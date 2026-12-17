import { AxiosError, AxiosHeaders } from 'axios';
import { getApiErrorMessage } from './api';

const axiosError = (status: number | undefined, data?: unknown) => {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError(
    'erro',
    'ERR',
    config,
    {},
    status === undefined ? undefined : { status, data, statusText: '', headers: {}, config },
  );
};

describe('getApiErrorMessage', () => {
  it('usa a mensagem do backend (texto ou lista)', () => {
    expect(getApiErrorMessage(axiosError(409, { message: 'Código em uso.' }))).toBe('Código em uso.');
    expect(getApiErrorMessage(axiosError(400, { message: ['A.', 'B.'] }))).toBe('A. B.');
  });

  it('429 e falta de rede têm mensagens próprias', () => {
    expect(getApiErrorMessage(axiosError(429, { message: 'ThrottlerException: Too Many Requests' }))).toMatch(
      /Aguarde/,
    );
    expect(getApiErrorMessage(axiosError(undefined))).toBe('Sem conexão com o servidor.');
  });

  it('erro qualquer cai no fallback', () => {
    expect(getApiErrorMessage(new Error('x'), 'Falhou.')).toBe('Falhou.');
  });
});
