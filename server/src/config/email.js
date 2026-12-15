import nodemailer from 'nodemailer'
export const emailReady = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS)
export const transporter = emailReady ? nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } }) : null
