'use client';

import { useEffect, useState } from 'react';
import { db } from './firebase'; // Usamos el archivo que creaste
import { collection, getDocs, limit, query } from 'firebase/firestore';

const FirebaseTest = () => {
  const [status, setStatus] = useState('Probando conexión...');
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const testConnection = async () => {
      try {
        // --- IMPORTANTE ---
        // Reemplaza 'users' con el nombre de una colección REAL que tengas en tu Firestore.
        const testCollection = collection(db, 'users');
        const q = query(testCollection, limit(5));
        const querySnapshot = await getDocs(q); // Leemos solo 5 documentos para la prueba

        const documents = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setData(documents);

        const successMessage = `✅ Conexión a Firestore exitosa. Se encontraron ${querySnapshot.size} documentos.`;
        console.log(successMessage, documents);
        setStatus(successMessage);

      } catch (error) {
        console.error("❌ Error al conectar con Firestore:", error);
        setStatus(`❌ Error al conectar. Revisa la consola del navegador para más detalles.`);
      }
    };

    testConnection();
  }, []);

  return (
    <div className="m-8 p-6 border-2 border-dashed border-gray-400 rounded-lg bg-gray-50 text-black">
      <h2 className="font-bold text-xl mb-2">Prueba de Conexión a Firebase/Firestore</h2>
      <p><strong>Estado:</strong> {status}</p>
    </div>
  );
};

export default FirebaseTest;