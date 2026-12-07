import { Link } from 'wouter';
import { whatsappUrl } from '@/config/constants';

const base = import.meta.env.BASE_URL;

export function CompressedGases() {
  return (
    <section id="gases" className="py-10 sm:py-16 bg-[hsl(var(--surface-1))]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-4xl font-extrabold mb-6">Gases y garrafas</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="flex flex-col rounded-2xl border border-border bg-background overflow-hidden">
            <img src={`${base}images/gases/cilindros-industriales.jpg`} alt="Cilindros de gases industriales" loading="lazy" className="w-full h-40 sm:h-52 object-contain bg-white" />
            <div className="flex flex-col flex-1 items-start gap-3 p-5">
              <h3 className="text-xl font-bold">Gases comprimidos</h3>
              <p>Oxígeno, acetileno, argón y CO₂ para soldadura y trabajos industriales. Te asesoramos para elegir el gas y el envase.</p>
              <Link href="/productos?categoria=Gases" className="mt-auto inline-flex items-center min-h-11 px-4 rounded-xl border border-primary/40 text-primary font-semibold hover:bg-primary/10">
                Ver productos de gases en la tienda
              </Link>
            </div>
          </article>
          <article className="flex flex-col rounded-2xl border border-border bg-background overflow-hidden">
            <img src={`${base}images/gases/ypf-gas.png`} alt="Garrafas para recambio en OXI-GAS" loading="lazy" className="w-full h-40 sm:h-52 object-contain bg-white" />
            <div className="flex flex-col flex-1 items-start gap-3 p-5">
              <h3 className="text-xl font-bold">Recambio de garrafas en Ciudadela</h3>
              <p>Recambio de garrafas de 10 y 15 kg, tubos de 45 kg y garrafas para autoelevadores Clark.</p>
              <p>¿Buscás recarga de gas? Trabajamos mediante recambio: entregás el envase vacío y recibís uno lleno.</p>
              <div className="space-y-2 text-sm">
                <p><strong>Retiro en el local:</strong> en Acosta 1906 te sale más barato.</p>
                <p><strong>Entrega a domicilio opcional:</strong> llevamos el envase lleno a tu puerta y retiramos el vacío.</p>
                <p>Reparto por Ciudadela, Caseros, Ramos Mejía y zonas cercanas.</p>
                <p>¿Estás en otra zona? Consultanos según nuestro recorrido y disponibilidad.</p>
              </div>
              <a href={whatsappUrl('Hola OXI-GAS, quiero consultar por recambio de garrafas. Mi envase es de ____ y estoy en ____. ¿Me pasan el precio para retiro y entrega?')}
                target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center min-h-11 px-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90">
                Consultar recambio por WhatsApp
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
