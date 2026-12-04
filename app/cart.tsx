import { Redirect } from 'expo-router';

import { CART_HREF } from '@utils/navigation';

/** Legacy `/cart` Stack entry — forwards to the real cart tab. */
export default function CartRedirect() {
  return <Redirect href={CART_HREF} />;
}
