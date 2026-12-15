/**
 * Archivo: Backend/src/services/servicioCorreo.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo servicioCorreo: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import net from 'node:net';
import { env } from '../config/env.js';

function smtpCommand(socket: net.Socket, command: string): Promise<void> {
  return new Promise((resolve, reject) => { socket.write(`${command}\r\n`, (error) => error ? reject(error) : resolve()); });
}
/** Envía sólo al SMTP configurado (por defecto localhost:2525); nunca usa un proveedor público implícito. */
export async function sendLocalEmail(to: string, subject: string, body: string): Promise<void> {
  const socket = net.createConnection({ host: env.smtp.host, port: env.smtp.port });
  await new Promise<void>((resolve, reject) => { socket.once('error', reject); socket.once('data', () => resolve()); });
  try {
    await smtpCommand(socket, 'EHLO localhost'); await smtpCommand(socket, `MAIL FROM:<${env.smtp.from}>`); await smtpCommand(socket, `RCPT TO:<${to}>`); await smtpCommand(socket, 'DATA');
    await smtpCommand(socket, `From: ${env.smtp.from}\r\nTo: ${to}\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${body}\r\n.`); await smtpCommand(socket, 'QUIT');
  } finally { socket.end(); }
}
