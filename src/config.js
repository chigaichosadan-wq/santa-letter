// Supabase の接続先（どちらもサイトに入れて大丈夫な「公開用」の値）
// ⚠️ service_role / secret キーはここに絶対に書かないこと
export const SUPABASE_URL = 'https://nacnhpccvoahrhpffxya.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_y-0a508QDeBfrCG4D7rFdQ_uRv2qGJo'; // Publishable key（公開してよいキー）

// 部屋のバージョン。部屋の家具や入れ物を変えたら上げる（古い手紙は room_ver を見て扱いを決める）
export const ROOM_VER = 1;
