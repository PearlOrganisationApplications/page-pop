import React, { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import InternetConnectionLost from "./InternetConnectionLost";

export default function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  if (isConnected === null) {
    return null; 
  }

  if (!isConnected) {
    return <InternetConnectionLost />;
  }

  return <>{children}</>;
}
