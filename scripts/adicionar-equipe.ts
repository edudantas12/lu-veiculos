/**
 * Libera o acesso ao painel para um usuário já criado em Supabase → Authentication → Users.
 *   npm run equipe:adicionar -- email@exemplo.com "Nome da pessoa"
 *   npm run equipe:remover   -- email@exemplo.com
 */
import { supabaseAdmin } from './_supabase-admin';

const [acao, email, nome] = process.argv.slice(2);
if (!email || (acao === 'adicionar' && !nome)) {
  console.error('Uso: npm run equipe:adicionar -- email "Nome"   |   npm run equipe:remover -- email');
  process.exit(1);
}
const sb = supabaseAdmin();

let usuario;
for (let pagina = 1; !usuario; pagina++) {
  const { data, error } = await sb.auth.admin.listUsers({ page: pagina, perPage: 200 });
  if (error) throw error;
  usuario = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (data.users.length < 200) break;
}
if (!usuario) {
  console.error(`Não achei o usuário ${email}. Crie primeiro em Supabase → Authentication → Users → Add user.`);
  process.exit(1);
}

if (acao === 'remover') {
  const { error } = await sb.from('equipe').delete().eq('user_id', usuario.id);
  if (error) throw error;
  console.log(`Acesso de ${email} removido.`);
} else {
  const { error } = await sb.from('equipe').upsert({ user_id: usuario.id, nome });
  if (error) throw error;
  console.log(`${nome} (${email}) agora tem acesso ao painel.`);
}
