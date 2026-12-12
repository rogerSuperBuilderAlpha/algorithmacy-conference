export const metadata = {
  title: 'Algorithmacy',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

const metaPixel = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1781270322968859');
fbq('track', 'PageView');`;

const googleTag = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5G3TRQ8M" />
        <script dangerouslySetInnerHTML={{ __html: googleTag }} />
        <script dangerouslySetInnerHTML={{ __html: metaPixel }} />
      </head>
      <body>
        <link rel="stylesheet" href="/assets/css/x-follow.css" />
        {children}
        <script src="/assets/js/x-follow.js" defer />
        <noscript
          dangerouslySetInnerHTML={{
            __html: '<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1781270322968859&ev=PageView&noscript=1" />',
          }}
        />
      </body>
    </html>
  );
}
