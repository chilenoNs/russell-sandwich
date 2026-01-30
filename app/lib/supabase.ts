import { createClient } from '@supabase/supabase-js'

// Prueba pegando los valores reales aquí directamente
const supabaseUrl = 'https://nrhiezqbjykidmpmqzbd.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5yaGllenFianlraWRtcG1xemJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3MjY4NjgsImV4cCI6MjA4NTMwMjg2OH0.lxNHBVH2GY6yXNW_B0qUPur_1qopH-mA4wMh--z7t_E'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)