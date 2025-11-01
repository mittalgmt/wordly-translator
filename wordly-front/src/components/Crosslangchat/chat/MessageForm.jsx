// import React from 'react';

// const MessageForm = ({ value, setValue, onButtonClicked }) => {
//   return (
//     <form onSubmit={onButtonClicked} className="mt-4">
//       <textarea
//         value={value}
//         onChange={(e) => setValue(e.target.value)}
//         placeholder="Type your message..."
//         rows={2}
//         className="w-full bg-gray-800 text-white border border-purple-500 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-600 resize-none mb-2"
//       />
//       <button
//         type="submit"
//         className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-lg transition"
//       >
//         Send
//       </button>
//     </form>
//   );
// };

// export default MessageForm;
import React from 'react';

const MessageForm = ({ value, setValue, onButtonClicked }) => {
  return (
    <form onSubmit={onButtonClicked} className="mt-2">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type your message..."
        rows={2}
        className="w-full bg-gray-800 text-white border border-purple-500 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-600 resize-none mb-2"
      />
      <button
        type="submit"
        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-lg transition"
      >
        Send
      </button>
    </form>
  );
};

export default MessageForm;
