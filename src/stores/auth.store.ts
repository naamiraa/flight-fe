import axios from "axios";
import { defineStore } from "pinia";
import { toast } from "vue-sonner"; 

const AUTH_URL_API = import.meta.env.VITE_AUTH_API_URL|| "https://acc-be.beel.my.id/api/auth";
const PROFILE_FE_LOGIN_URL = import.meta.env.VITE_AUTH_FE_LOGIN_URL || "https://acc-fe.beel.my.id/auth/login"; 
const FE_BASE_URL = import.meta.env.VITE_FE_BASE_URL;

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null, 
    user: null as any | null, 
    loading: false,
    error: null as string | null,
  }),
  
  actions: {

    // Decode JWT 
    parseJwt(token: string) {
    try {
        const parts = token.split(".");
        if (parts.length < 3) return null; // JWT tidak valid

        const base64Url = parts[1];
        if (!base64Url) return null; 

        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

        const jsonPayload = decodeURIComponent(
        window.atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );

        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
    },


    //Fungsi Init (Dipanggil saat refresh halaman)
    initialize() {
      const token = localStorage.getItem('token');
      if (token) {
        this.token = token;
        // Ambil data user dari token yang tersimpan
        const payload = this.parseJwt(token);
        if (payload) {
          this.user = {
            id: payload.id,
            username: payload.sub, 
            role: payload.role,
            email: payload.email,
            name: payload.name || payload.sub // Pakai nama kalau ada, kalau gak ada pakai username
          };
        }
      }
    },


    // loginRedirect() {
    //   const callbackUrl = `${FE_BASE_URL}/login-success`; 
      
    //   const encodedCallback = encodeURIComponent(callbackUrl); 
      
    //   console.log("Redirecting to:", `${PROFILE_FE_LOGIN_URL}?redirect=${encodedCallback}`);
    //   window.location.href = `${PROFILE_FE_LOGIN_URL}?redirect=${encodedCallback}`;
    // },


    loginRedirect() {
      const base = (import.meta.env.VITE_FE_BASE_URL || "http://localhost:5173").replace(/\/$/, ''); 
      
      const callbackPath = "/login-success"; 

      const callbackUrl = `${base}${callbackPath}`; 
      const encodedCallback = encodeURIComponent(callbackUrl); 
      console.log("Redirecting to:", `${PROFILE_FE_LOGIN_URL}?redirect=${encodedCallback}`);
      window.location.href = `${PROFILE_FE_LOGIN_URL}?redirect=${encodedCallback}`;
     },


    // exchange token
    async exchangeToken(ott: string) {
      this.loading = true;
      this.error = null;

      try {
        const payload = { ott: ott };
        const response = await axios.post(`${AUTH_URL_API}/exchange`, payload);

        const data = response.data.data;
        
        if (data && data.token) {
            // SIMPAN TOKEN
            this.token = data.token;
            localStorage.setItem('token', data.token);

            // DECODE & SET USER STATE
            const jwtPayload = this.parseJwt(data.token);
            if (jwtPayload) {
                this.user = {
                  id: jwtPayload.id,
                    username: jwtPayload.sub, 
                    role: jwtPayload.role,
                    email: jwtPayload.email,
                    name: jwtPayload.name || jwtPayload.sub
                };
            }
            
            toast.success("Login Berhasil!");
            return true; 
        } else {
            throw new Error("Token tidak ditemukan di response");
        }

      } catch (err: any) {
        console.error("Gagal Exchange Token:", err);
        this.error = "Gagal login";
        toast.error("Gagal Login SSO");
        return false; 
      } finally {
        this.loading = false;
      }
    },

    logout() {
      this.token = null;
      localStorage.removeItem('token');
      window.location.href = '/'; 
    }
  }
})