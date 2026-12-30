import React, { useState, useEffect } from "react";
import { CATEGORIES, imageUrl, toText } from "../../recipeUtils";
import "./AddRecipeForm.css";

const AddRecipeForm = ({ initialRecipe, onSave, onClose }) => {
  const isEditing = Boolean(initialRecipe._id);
  const [values, setValues] = useState({
    title: initialRecipe.title || "",
    category: initialRecipe.category || "",
    ingredients: toText(initialRecipe.ingredients),
    instructions: toText(initialRecipe.instructions),
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(imageUrl(initialRecipe.image));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!photo) return undefined;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const handleChange = ({ target }) =>
    setValues((previous) => ({ ...previous, [target.name]: target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    const formData = new FormData();
    Object.entries(values).forEach(([name, value]) =>
      formData.append(name, value.trim())
    );
    if (photo) formData.append("image", photo);
    onSave(formData, setError);
  };

  return (
    <div className="recipe-form-overlay">
      <form
        className="recipe-form"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="recipe-form-title"
      >
        <h2 id="recipe-form-title">{isEditing ? "Edit Recipe" : "Add Recipe"}</h2>

        <label>
          Title
          <input name="title" value={values.title} onChange={handleChange} required autoFocus />
        </label>
        <label>
          Category
          <select name="category" value={values.category} onChange={handleChange} required>
            <option value="">Choose a shelf</option>
            {CATEGORIES.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ingredients
          <small>One per line. End a line with ":" to start a section.</small>
          <textarea name="ingredients" rows="6" value={values.ingredients} onChange={handleChange} required />
        </label>
        <label>
          Instructions
          <small>One step per line.</small>
          <textarea name="instructions" rows="8" value={values.instructions} onChange={handleChange} required />
        </label>
        <label>
          Photo
          <input
            type="file"
            accept="image/*"
            onChange={({ target }) => target.files[0] && setPhoto(target.files[0])}
          />
        </label>
        {preview && <img src={preview} alt="" onError={() => setPreview(null)} />}

        {error && <p role="alert">{error}</p>}
        <div className="recipe-form__buttons">
          <button type="button" className="pantry-button pantry-button--quiet" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="pantry-button">
            Save Recipe
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddRecipeForm;
