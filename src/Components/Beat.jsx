/* eslint-disable react/prop-types */
// One section of the page. "hold" is how many screens of scrolling it stays for.
function Beat({ id, hold, as: Tag = 'section', className = '', pinClass = '', children }) {
  return (
    <Tag id={id} data-beat='' className={`beat ${className}`} style={{ '--hold': hold }}>
      <div className={`pin ${pinClass}`}>{children}</div>
    </Tag>
  );
}

export default Beat;
