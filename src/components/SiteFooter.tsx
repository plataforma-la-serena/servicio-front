import Link from "next/link";
import { SEASON_LABEL } from "@/lib/season";
import { humanWhatsappHref, HUMAN_WHATSAPP_LABEL } from "@/lib/whatsapp";

export function SiteFooter() {
  return (
    <footer id="contacto" className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="footer-brand-name">
              <img
                src="/logo-alquileres-4-esquinas.svg"
                alt=""
                className="brand-logo brand-logo--footer"
                width={104}
                height={58}
              />
              <span>Alquileres 4 Esquinas</span>
            </p>
            <p className="footer-copy">
              Departamentos temporarios en La Serena para la temporada de
              verano.
            </p>
          </div>

          <div className="footer-nav">
            <p className="footer-label">Navegación</p>
            <ul className="footer-links">
              <li>
                <Link href="/">Inicio</Link>
              </li>
              <li>
                <Link href="/departamentos">Departamentos</Link>
              </li>
              <li>
                <Link href="/como-reservar">Cómo reservar</Link>
              </li>
              <li>
                <Link href="/contacto">Contacto</Link>
              </li>
            </ul>
          </div>

          <div className="footer-contact">
            <p className="footer-label">Contacto</p>
            <ul className="footer-links">
              <li>La Serena, Chile</li>
              <li>Temporada {SEASON_LABEL}</li>
              <li>Atención por WhatsApp</li>
              <li>
                Atención personal:{" "}
                <a
                  href={humanWhatsappHref(
                    "Hola, quiero hablar con una persona sobre los departamentos en La Serena.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {HUMAN_WHATSAPP_LABEL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Alquileres 4 Esquinas · La Serena, Chile</span>
          <span>Temporada {SEASON_LABEL}</span>
        </div>
      </div>
    </footer>
  );
}
