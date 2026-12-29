import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

const FALLBACK_SETTINGS = {
  businessName: 'LAXMI MOTORS',
  brand: 'Balmerol Lubricants',
  tagline: 'Power Your Drive. Protect Your Engine.',
  contactNumber: '+91 6299-204326',
  whatsappNumber: '+91 94316-20842',
  address: 'Muzaffarpur, Bihar, India',
  streetAddressPlaceholder: 'Full street address not yet provided — update in Admin Dashboard',
  openingHours: 'Opening hours not yet provided — call +91 6299-204326 to confirm',
  certificate: {
    title: 'Authorised Automotive Distributor Certificate',
    issuer: 'Balmer Lawrie & Co. Ltd. (A Government of India Enterprise)',
    recipient: 'LAXMI MOTORS, MUZAFFARPUR, BIHAR',
    designation: 'Authorised Automotive Distributor for Balmerol Lubricants',
    validFrom: '1st April 2026',
    validTo: '31st March 2027',
    signatory: 'Raj Maitee, Chief Operating Officer (SBU : Greases & Lubricants)',
    imageUrl: '/uploads/certificate/distributor-certificate.jpg',
  },
  galleryImages: [
    {
      _id: 'g1',
      url: '/uploads/shop/shop-signboard.jpg',
      title: 'Laxmi Motors — Balmerol Signboard',
      caption: 'Authorised Automotive Retail Distributor of Balmer Lawrie & Co. Ltd. in Muzaffarpur, Bihar.',
      section: 'Shop Exterior',
      featuredInHero: true,
    },
    {
      _id: 'g2',
      url: '/uploads/shop/shop-exterior-entrance.jpg',
      title: 'Laxmi Motors Shop Entrance',
      caption: 'Shop frontage with Balmerol Ultima Plus CI-4 Plus drums stacked ready for dispatch.',
      section: 'Shop Exterior',
      featuredInHero: true,
    },
    {
      _id: 'g3',
      url: '/uploads/shop/balmerol-hp-drums.jpg',
      title: 'Balmerol HP Gear Oil Drums & Pails',
      caption: 'Balmerol HP 80W-90 GL-4 and HP 90 GL-4 drums alongside Balmerol CPRB and grease pails.',
      section: 'Balmerol Stock',
      featuredInHero: true,
    },
    {
      _id: 'g4',
      url: '/uploads/shop/balmerol-shelves-closeup.jpg',
      title: 'Retail Lubricant Display Rack',
      caption: 'Stocked shelves featuring Balmerol Race 4T, Ultima Plus, CNG Universal, HP Plus, Autoplex Red, and CPRB.',
      section: 'Balmerol Stock',
      featuredInHero: true,
    },
    {
      _id: 'g5',
      url: '/uploads/shop/shop-inventory-wide.jpg',
      title: 'Full Shop Inventory & Grease Cartons',
      caption: 'Wide view of Balmerol bottles, MP3 (N) 0.5 kg and Autoplex Red 1 kg cartons, and bulk pails.',
      section: 'Product Inventory',
      featuredInHero: false,
    },
    {
      _id: 'g6',
      url: '/uploads/shop/shop-interior-office.jpg',
      title: 'Laxmi Motors Office & Dispatch Desk',
      caption: 'Shop interior featuring the framed Balmerol Authorised Distributor certificate and retail counter.',
      section: 'Shop Interior',
      featuredInHero: false,
    },
    {
      _id: 'g7',
      url: '/uploads/certificate/distributor-certificate.jpg',
      title: 'Balmerol Authorised Distributor Certificate',
      caption: 'Issued by Balmer Lawrie & Co. Ltd. Valid from 1st April 2026 to 31st March 2027.',
      section: 'Distributor Certificate',
      featuredInHero: false,
    },
  ],
};

const StoreContext = createContext({
  settings: FALLBACK_SETTINGS,
  loadingSettings: false,
  refreshSettings: async () => {},
});

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [loadingSettings, setLoadingSettings] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await api.getSettings();
      if (data?.settings) setSettings(data.settings);
    } catch {
      // Keep authentic fallback settings when API is offline during static preview
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <StoreContext.Provider value={{ settings, loadingSettings, refreshSettings }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
