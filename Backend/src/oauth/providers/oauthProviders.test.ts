/**
 * Archivo: Backend/src/oauth/providers/oauthProviders.test.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo oauthProviders.test: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import { env } from '../../config/env.js';
import { OAuthProviderError } from '../../errors/erroresOAuth.js';
import { createOAuthState } from '../state.js';
import { discordProvider } from './discordProvider.js';
import { facebookProvider } from './facebookProvider.js';
import { githubProvider } from './githubProvider.js';
import { googleProvider } from './googleProvider.js';

const originalFetch = globalThis.fetch;

test('los proveedores quedan no configurados cuando faltan credenciales', () => {
  clearTestCredentials();
  assert.equal(googleProvider.isConfigured(), false);
  assert.equal(githubProvider.isConfigured(), false);
  assert.equal(discordProvider.isConfigured(), false);
  assert.equal(facebookProvider.isConfigured(), false);
});

function setTestCredentials(): void {
  env.oauth.google.clientId = 'google-test-client';
  env.oauth.google.clientSecret = 'google-test-secret';
  env.oauth.github.clientId = 'github-test-client';
  env.oauth.github.clientSecret = 'github-test-secret';
  env.oauth.discord.clientId = 'discord-test-client';
  env.oauth.discord.clientSecret = 'discord-test-secret';
  env.oauth.facebook.clientId = 'facebook-test-client';
  env.oauth.facebook.clientSecret = 'facebook-test-secret';
}

function clearTestCredentials(): void {
  env.oauth.google.clientId = '';
  env.oauth.google.clientSecret = '';
  env.oauth.github.clientId = '';
  env.oauth.github.clientSecret = '';
  env.oauth.discord.clientId = '';
  env.oauth.discord.clientSecret = '';
  env.oauth.facebook.clientId = '';
  env.oauth.facebook.clientSecret = '';
}

test('los adaptadores generan URLs con state y PKCE/nonce sin contactar proveedores', () => {
  setTestCredentials();
  try {
    const googleState = createOAuthState('google', '/state', { codeVerifier: 'google-verifier', nonce: 'google-nonce' });
    const googleUrl = new URL(googleProvider.createAuthorizationUrl(googleState));
    assert.equal(googleUrl.hostname, 'accounts.google.com');
    assert.equal(googleUrl.searchParams.get('state'), googleState.state);
    assert.equal(googleUrl.searchParams.get('nonce'), 'google-nonce');
    assert.equal(googleUrl.searchParams.get('code_challenge_method'), 'S256');

    const githubState = createOAuthState('github', '/router/dashboard', { codeVerifier: 'github-verifier' });
    const githubUrl = new URL(githubProvider.createAuthorizationUrl(githubState));
    assert.equal(githubUrl.hostname, 'github.com');
    assert.equal(githubUrl.searchParams.get('code_challenge_method'), 'S256');

    const discordState = createOAuthState('discord', '/state', { codeVerifier: 'discord-verifier' });
    const discordUrl = new URL(discordProvider.createAuthorizationUrl(discordState));
    assert.equal(discordUrl.hostname, 'discord.com');
    assert.equal(discordUrl.searchParams.get('code_challenge_method'), 'S256');

    const facebookState = createOAuthState('facebook', '/state');
    const facebookUrl = new URL(facebookProvider.createAuthorizationUrl(facebookState));
    assert.equal(facebookUrl.hostname, 'www.facebook.com');
    assert.equal(facebookUrl.searchParams.get('state'), facebookState.state);
  } finally {
    clearTestCredentials();
  }
});

test('Google rechaza un ID token inválido mediante una llamada externa simulada', async () => {
  setTestCredentials();
  const state = createOAuthState('google', '/state', { codeVerifier: 'google-verifier', nonce: 'google-nonce' });
  globalThis.fetch = async () => new Response(JSON.stringify({ access_token: 'mock-access', id_token: 'invalid-id-token' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });

  try {
    await assert.rejects(
      googleProvider.exchangeCode('mock-code', state),
      (error: unknown) => error instanceof OAuthProviderError,
    );
  } finally {
    globalThis.fetch = originalFetch;
    clearTestCredentials();
  }
});

test('GitHub normaliza únicamente el email verificado del perfil simulado', async () => {
  setTestCredentials();
  const state = createOAuthState('github', '/state', { codeVerifier: 'github-verifier' });
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('/access_token')) return new Response(JSON.stringify({ access_token: 'mock-access' }));
    if (url.endsWith('/user')) return new Response(JSON.stringify({ id: 42, login: 'test-user', name: null }));
    return new Response(JSON.stringify([
      { email: 'unverified@example.invalid', primary: true, verified: false },
      { email: 'verified@example.invalid', primary: false, verified: true },
    ]));
  };

  try {
    const identity = await githubProvider.exchangeCode('mock-code', state);
    assert.equal(identity.providerUserId, '42');
    assert.equal(identity.email, 'verified@example.invalid');
  } finally {
    globalThis.fetch = originalFetch;
    clearTestCredentials();
  }
});

test('Discord rechaza un email no verificado en un perfil simulado', async () => {
  setTestCredentials();
  const state = createOAuthState('discord', '/state', { codeVerifier: 'discord-verifier' });
  globalThis.fetch = async (input) => {
    if (String(input).includes('/oauth2/token')) return new Response(JSON.stringify({ access_token: 'mock-access' }));
    return new Response(JSON.stringify({ id: 'discord-42', username: 'test-user', email: 'unverified@example.invalid', verified: false }));
  };

  try {
    const identity = await discordProvider.exchangeCode('mock-code', state);
    assert.equal(identity.providerUserId, 'discord-42');
    assert.equal(identity.email, null);
  } finally {
    globalThis.fetch = originalFetch;
    clearTestCredentials();
  }
});

test('Facebook no vincula automáticamente por un email sin verificación explícita', async () => {
  setTestCredentials();
  const state = createOAuthState('facebook', '/state');
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('/oauth/access_token')) return new Response(JSON.stringify({ access_token: 'mock-access' }));
    return new Response(JSON.stringify({ id: 'facebook-42', name: 'Test User', email: 'unknown@example.invalid' }));
  };

  try {
    const identity = await facebookProvider.exchangeCode('mock-code', state);
    assert.equal(identity.providerUserId, 'facebook-42');
    assert.equal(identity.email, null);
  } finally {
    globalThis.fetch = originalFetch;
    clearTestCredentials();
  }
});

test('los adaptadores convierten timeout y perfil incompleto en errores OAuth controlados', async () => {
  setTestCredentials();
  const state = createOAuthState('github', '/state', { codeVerifier: 'github-verifier' });
  globalThis.fetch = async () => {
    throw new Error('simulated timeout');
  };

  try {
    await assert.rejects(githubProvider.exchangeCode('mock-code', state), (error: unknown) => error instanceof OAuthProviderError);
  } finally {
    globalThis.fetch = originalFetch;
    clearTestCredentials();
  }
});

test('GitHub rechaza un perfil simulado sin identificador', async () => {
  setTestCredentials();
  const state = createOAuthState('github', '/state', { codeVerifier: 'github-verifier' });
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes('/access_token')) return new Response(JSON.stringify({ access_token: 'mock-access' }));
    if (url.endsWith('/user')) return new Response(JSON.stringify({ login: 'incomplete' }));
    return new Response(JSON.stringify([]));
  };

  try {
    await assert.rejects(githubProvider.exchangeCode('mock-code', state), (error: unknown) => error instanceof OAuthProviderError);
  } finally {
    globalThis.fetch = originalFetch;
    clearTestCredentials();
  }
});
