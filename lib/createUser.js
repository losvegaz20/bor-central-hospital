import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export async function createUser({
  email,
  password,
  username,
  role,
  fullName,
  phone
}) {
  try {
    // 1. Create Firebase Auth account
    const userCred = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const uid = userCred.user.uid;

    // 2. Create Firestore user profile
    await setDoc(doc(db, "users", uid), {
      uid,
      email,
      username,
      role,
      fullName,
      phone,
      status: "active",
      createdAt: Date.now()
    });

    return {
      success: true,
      uid
    };

  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
}