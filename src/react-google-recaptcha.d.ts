declare module 'react-google-recaptcha' {
    import * as React from 'react';
  
    interface ReCAPTCHAProps {
      sitekey: string;
      onChange?: (value: string | null) => void;
      onExpired?: () => void;
      onErrored?: () => void;
      theme?: 'light' | 'dark';
      type?: 'image' | 'audio';
      size?: 'compact' | 'normal' | 'invisible';
      tabindex?: number;
      badge?: 'bottomright' | 'bottomleft' | 'inline';
      hl?: string;
      isolated?: boolean;
    }
  
    export default class ReCAPTCHA extends React.Component<ReCAPTCHAProps> {}
  }
  