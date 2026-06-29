import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  User,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import type { UserProfile } from '../types'

type AuthContextType = {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, profile: Partial<UserProfile>) => Promise<void>
  signOut: () => Promise<void>
  /** تسجيل دخول مجهول لولي الأمر (بدون بريد/كلمة مرور) */
  ensureParentSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

/** Firestore لا يقبل undefined — نزيل الحقول غير المعرّفة قبل الحفظ */
function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined))
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u ?? null)
      if (!u) {
        setProfile(null)
        setLoading(false)
        return
      }
      const loadProfile = async () => {
        try {
          const ref = doc(db, 'users', u.uid)
          const snap = await getDoc(ref)
          setProfile(snap.exists() ? (snap.data() as UserProfile) : null)
        } catch (err) {
          console.error('Firestore: قراءة الملف الشخصي (users) — تأكد من نشر القواعد ووجود وثيقة المستخدم', err)
          setProfile(null)
        }
        setLoading(false)
      }
      loadProfile().catch((err) => {
        console.error('Auth callback error', err)
        setProfile(null)
        setLoading(false)
      })
    })
    return () => unsub()
  }, [])

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUp = async (
    email: string,
    password: string,
    extra: Partial<UserProfile>
  ) => {
    const { user: u } = await createUserWithEmailAndPassword(auth, email, password)
    const profileData: UserProfile = {
      uid: u.uid,
      email: u.email ?? undefined,
      role: extra.role ?? 'parent',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...extra,
    }
    const { setDoc } = await import('firebase/firestore')
    await setDoc(doc(db, 'users', u.uid), stripUndefined(profileData as unknown as Record<string, unknown>))
    setProfile(profileData)
  }

  const signOut = async () => {
    await fbSignOut(auth)
    setProfile(null)
  }

  const ensureParentSession = async () => {
    let u = auth.currentUser
    if (!u) {
      const { user: anon } = await signInAnonymously(auth)
      u = anon
    }
    if (!u) return
    const ref = doc(db, 'users', u.uid)
    const snap = await getDoc(ref)
    if (!snap.exists()) {
      const profileData: UserProfile = {
        uid: u.uid,
        role: 'parent',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      await setDoc(ref, profileData)
      setProfile(profileData)
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, signIn, signUp, signOut, ensureParentSession }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
