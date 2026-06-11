/**
 * Login del asesor contra MS1 (mutation GraphQL sobre HTTP, via gateway).
 * Devuelve { token, rol, usuario } y guarda la sesion.
 */
import axios from 'axios';
import { ENV } from '../config/env';
import { saveSession, Session } from './session';

const LOGIN_MUTATION = `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      rol
      usuario { id nombre email }
    }
  }
`;

interface LoginResponse {
  data?: {
    login: {
      token: string;
      rol: string;
      usuario: { id: string; nombre: string; email: string };
    };
  };
  errors?: { message: string }[];
}

export async function login(email: string, password: string): Promise<Session> {
  const { data } = await axios.post<LoginResponse>(
    ENV.MS1_GRAPHQL_URL,
    { query: LOGIN_MUTATION, variables: { email, password } },
    { headers: { 'Content-Type': 'application/json' }, timeout: 20000 },
  );

  if (data.errors?.length) {
    throw new Error(data.errors[0].message || 'Credenciales incorrectas');
  }
  const login = data.data?.login;
  if (!login?.token) {
    throw new Error('Credenciales incorrectas');
  }

  return saveSession(login.token, login.rol, login.usuario?.nombre ?? email);
}
