import { useParams } from 'react-router-dom';

const NotFound = () => {
  const params = useParams();
  console.log('Route Params', params);
  return (
    <div className="not-found-page">
      <h1>Oops! You seem to be lost.</h1>
    </div>
  );
};

export { NotFound };
