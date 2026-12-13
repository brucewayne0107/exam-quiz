// 云端存进度（Supabase）。url 和 key 都空 = 不开同步，网站照旧只把进度存在本机浏览器。
// key 填 Supabase 的 publishable key（sb_publishable_…，或旧的 anon key）：它本来就是公开的，
// 安全靠数据库的 RLS（每人只能读写自己那一行）和后台「关闭注册」（只有你手动建的账户能登录）。
// 千万不要填 secret / service_role key。
// domain：登录时只输「quiz01」这样的短名字，会自动补成 quiz01@<domain>（后台建账户时用这个邮箱）。
window.EQ_SYNC = {
  url: 'https://sukpuxmpicjryzhnzkst.supabase.co',
  key: 'sb_publishable_1ACwr4oFxmBzCuetDYu6xQ_8BKucvgG',
  domain: 'exam-quiz.local'
};
