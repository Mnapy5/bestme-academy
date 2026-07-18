import DOMPurify from 'dompurify';

/**
 * Composant pour afficher du texte en toute sécurité
 * Évite les attaques XSS en sanitizing le contenu
 * @param {Object} props
 * @param {string} props.text - Texte à afficher (peut contenir du HTML)
 * @param {string} props.tag - Balise HTML à utiliser (par défaut: 'span')
 * @param {string} props.className - Classes CSS additionnelles
 */
const SafeText = ({ text, tag: Tag = 'span', className = '', ...props }) => {
  // Sanitize le contenu pour éviter les attaques XSS
  const sanitizedHTML = DOMPurify.sanitize(text || '', {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  });

  return (
    <Tag
      className={className}
      {...props}
      dangerouslySetInnerHTML={{ __html: sanitizedHTML }}
    />
  );
};

export default SafeText;
