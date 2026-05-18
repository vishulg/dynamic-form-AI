import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Upload,
  Info,
  Search,
  X
} from "lucide-react";

const DynamicForm = ({ config }) => {

  const [renderCCount, setRenderCount] = useState(0);

  useEffect(() => {
    setRenderCount((count) => count + 1);
  }, [config]);

  const getColSpanClass = (
    span = 12
  ) => {
    const map = {
      1: "col-span-1",
      2: "col-span-2",
      3: "col-span-3",
      4: "col-span-4",
      5: "col-span-5",
      6: "col-span-6",
      7: "col-span-7",
      8: "col-span-8",
      9: "col-span-9",
      10: "col-span-10",
      11: "col-span-11",
      12: "col-span-12"
    };

    return (
      map[span] ||
      "col-span-12"
    );
  };

  const initialData = useMemo(
    () => {
      return config.fields.reduce(
        (acc, field) => {
          switch (
            field.type
          ) {
            case "multiselect":
              acc[field.name] =
                field.defaultValue ||
                [];
              break;

            case "checkbox":
            case "switch":
              acc[field.name] =
                field.defaultValue ||
                false;
              break;

            case "range":
              acc[field.name] =
                field.defaultValue ||
                field.min ||
                0;
              break;

            case "color":
              acc[field.name] =
                field.defaultValue ||
                "#0d4481";
              break;

            case "file":
              acc[field.name] =
                null;
              break;

            case "file-multiple":
              acc[field.name] =
                [];
              break;

            default:
              acc[field.name] =
                field.defaultValue ||
                "";
          }

          return acc;
        },
        {}
      );
    },
    [config]
  );

  const [formData, setFormData] =
    useState(initialData);

  const [errors, setErrors] =
    useState({});

  const completionPercentage =
    useMemo(() => {
      const requiredFields =
        config.fields.filter(
          (field) =>
            field.required
        );

      if (
        requiredFields.length ===
        0
      ) {
        return 100;
      }

      let completed = 0;

      requiredFields.forEach(
        (field) => {
          const value =
            formData[
              field.name
            ];

          const isFilled =
            value !== "" &&
            value !== null &&
            value !==
              undefined &&
            value !== false &&
            (!Array.isArray(
              value
            ) ||
              value.length >
                0);

          if (isFilled) {
            completed += 1;
          }
        }
      );

      return Math.round(
        (completed /
          requiredFields.length) *
          100
      );
    }, [
      config.fields,
      formData
    ]);

  const validateField = (
    field,
    value
  ) => {
    const rules =
      field.validation || {};

    if (field.required) {
      if (
        value === "" ||
        value === null ||
        value ===
          undefined ||
        value === false ||
        (Array.isArray(
          value
        ) &&
          value.length === 0)
      ) {
        return (
          rules.messages
            ?.required ||
          `${field.label} is required`
        );
      }
    }

    if (
      rules.pattern &&
      value
    ) {
      const regex =
        new RegExp(
          rules.pattern
        );

      if (
        !regex.test(value)
      ) {
        return (
          rules.messages
            ?.pattern ||
          `Invalid ${field.label}`
        );
      }
    }

    return "";
  };

  const handleChange = (
    field,
    value
  ) => {
    setFormData((prev) => {
      const updatedData = {
        ...prev,
        [field.name]: value
      };

      config.fields.forEach(
        (item) => {
          if (
            item.dependsOn ===
            field.name
          ) {
            updatedData[
              item.name
            ] = "";
          }
        }
      );

      return updatedData;
    });

    setErrors((prev) => ({
      ...prev,
      [field.name]:
        validateField(
          field,
          value
        )
    }));
  };

  const handleSubmit = (
    e
  ) => {
    e.preventDefault();

    const newErrors = {};

    config.fields.forEach(
      (field) => {
        const error =
          validateField(
            field,
            formData[
              field.name
            ]
          );

        if (error) {
          newErrors[
            field.name
          ] = error;
        }
      }
    );

    setErrors(newErrors);

    if (
      Object.keys(newErrors)
        .length === 0
    ) {
      console.log(
        "Submitted Data:",
        formData
      );
    }
  };

  const handleReset = () => {
    setFormData(initialData);

    setErrors({});
  };

  const renderField = (
    field
  ) => {
    const commonProps = {
      id: field.id,
      name: field.name,
      placeholder:
        field.placeholder,
      disabled:
        field.disabled,

      className:
        "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 shadow-sm outline-none transition-all duration-300 focus:border-[#0d4481] focus:ring-4 focus:ring-[#0d4481]/10"
    };

    switch (field.type) {
      case "text":
      case "email":
      case "password":
      case "tel":
      case "url":
      case "search":
      case "date":
      case "time":
      case "datetime-local":
      case "month":
      case "week":
      case "number":
        return (
          <div className="relative">
            {field.type ===
              "search" && (
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            )}

            <input
              type={field.type}
              {...commonProps}
              value={
                formData[
                  field.name
                ]
              }
              min={field.min}
              max={field.max}
              step={field.step}
              readOnly={field.readonly}
              onChange={(e) =>
                handleChange(
                  field,
                  field.type ===
                    "number"
                    ? e.target
                        .value ===
                      ""
                      ? ""
                      : Number(
                          e
                            .target
                            .value
                        )
                    : e.target
                        .value
                )
              }
              className={`${commonProps.className} ${
                field.type ===
                "search"
                  ? "pl-11"
                  : ""
              } readonly:bg-gray-100`}
            />
          </div>
        );

      case "textarea":
        return (
          <textarea
            rows={
              field.rows || 4
            }
            {...commonProps}
            value={
              formData[
                field.name
              ]
            }
            onChange={(e) =>
              handleChange(
                field,
                e.target.value
              )
            }
            className={`${commonProps.className} resize-none`}
          />
        );

      case "select":
        let options =
          field.options || [];

        if (
          field.dependsOn &&
          field.dynamicOptions
        ) {
          options =
            field
              .dynamicOptions[
              formData[
                field
                  .dependsOn
              ]
            ] || [];
        }

        return (
          <select
            {...commonProps}
            value={
              formData[
                field.name
              ]
            }
            onChange={(e) =>
              handleChange(
                field,
                e.target.value
              )
            }
          >
            <option value="">
              Select
            </option>

            {options.map(
              (opt) => (
                <option
                  key={
                    opt.value
                  }
                  value={
                    opt.value
                  }
                >
                  {opt.label}
                </option>
              )
            )}
          </select>
        );

      case "multiselect":
        return (
          <div className="flex flex-wrap gap-3 rounded-lg border border-gray-200 bg-[#f8fbff] p-4">
            {field.options?.map(
              (opt) => {
                const selectedValues =
                  formData[
                    field.name
                  ] || [];

                const isChecked =
                  selectedValues.includes(
                    opt.value
                  );

                return (
                  <button
                    type="button"
                    key={
                      opt.value
                    }
                    onClick={() => {
                      let updated =
                        [
                          ...selectedValues
                        ];

                      if (
                        isChecked
                      ) {
                        updated =
                          updated.filter(
                            (
                              item
                            ) =>
                              item !==
                              opt.value
                          );
                      } else {
                        updated.push(
                          opt.value
                        );
                      }

                      handleChange(
                        field,
                        updated
                      );
                    }}
                    className={`rounded-full border px-5 py-2 text-sm font-medium transition-all duration-300 ${
                      isChecked
                        ? "border-[#0d4481] bg-[#0d4481] text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-[#0d4481] hover:text-[#0d4481]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              }
            )}
          </div>
        );

      case "radio":
        return (
          <div className="flex flex-wrap gap-4">
            {field.options?.map(
              (opt) => {
                const selected =
                  formData[
                    field.name
                  ] ===
                  opt.value;

                return (
                  <label
                    key={
                      opt.value
                    }
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-5 py-3 text-sm font-medium transition-all duration-300 ${
                      selected
                        ? "border-[#0d4481] bg-[#0d4481] text-white shadow-lg"
                        : "border-gray-200 bg-white text-gray-700 hover:border-[#0d4481]"
                    }`}
                  >
                    <input
                      type="radio"
                      name={
                        field.name
                      }
                      value={
                        opt.value
                      }
                      checked={
                        selected
                      }
                      onChange={(
                        e
                      ) =>
                        handleChange(
                          field,
                          e.target
                            .value
                        )
                      }
                      className="hidden"
                    />

                    {opt.label}
                  </label>
                );
              }
            )}
          </div>
        );

      case "checkbox":
        return (
          <label className="flex items-center gap-3 rounded-lg border border-gray-200 bg-[#f8fbff] p-4">
            <input
              type="checkbox"
              checked={
                formData[
                  field.name
                ]
              }
              onChange={(e) =>
                handleChange(
                  field,
                  e.target.checked
                )
              }
              className="h-5 w-5 rounded accent-[#0d4481]"
            />

            <span className="text-sm font-medium text-gray-700">
              {field.label}
            </span>
          </label>
        );

      case "switch":
        return (
          <div className="flex items-center gap-4 rounded-lg border border-gray-200 bg-[#f8fbff] p-4">
            <button
              type="button"
              onClick={() =>
                handleChange(
                  field,
                  !formData[
                    field.name
                  ]
                )
              }
              className={`relative h-7 w-14 rounded-full transition-all duration-300 ${
                formData[
                  field.name
                ]
                  ? "bg-[#0d4481]"
                  : "bg-gray-300"
              }`}
            >
              <div
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all duration-300 ${
                  formData[
                    field.name
                  ]
                    ? "left-8"
                    : "left-1"
                }`}
              />
            </button>

            <span className="text-sm font-medium text-gray-700">
              {field.label}
            </span>
          </div>
        );

      case "color":
        return (
          <div className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4">
            <input
              type="color"
              value={
                formData[
                  field.name
                ]
              }
              onChange={(e) =>
                handleChange(
                  field,
                  e.target.value
                )
              }
              className="h-14 w-20 cursor-pointer rounded-xl border-none bg-transparent"
            />

            <div
              className="h-10 w-10 rounded-full border border-gray-300"
              style={{
                background:
                  formData[
                    field.name
                  ]
              }}
            />

            <span className="rounded-lg bg-[#f4f7fb] px-3 py-2 font-mono text-sm text-gray-700">
              {
                formData[
                  field.name
                ]
              }
            </span>
          </div>
        );

      case "range":
        const min =
          field.min || 0;

        const max =
          field.max || 100;

        const value =
          formData[
            field.name
          ];

        const percentage =
          ((value - min) /
            (max - min)) *
          100;

        return (
          <div className="space-y-5">
            <div className="relative">
              <div
                className="absolute -top-10 -translate-x-1/2 rounded-full bg-[#0d4481] px-3 py-1 text-xs font-semibold text-white"
                style={{
                  left: `${percentage}%`
                }}
              >
                {value.toLocaleString()}
              </div>

              <input
                type="range"
                min={min}
                max={max}
                step={
                  field.step ||
                  1
                }
                value={value}
                onChange={(e) =>
                  handleChange(
                    field,
                    Number(
                      e.target
                        .value
                    )
                  )
                }
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-300 accent-[#0d4481]"
              />
            </div>
          </div>
        );

      case "file":
      case "file-multiple":
        return (
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#0d4481]/30 bg-[#f8fbff] px-6 py-10 transition-all hover:border-[#0d4481] hover:bg-[#eef5ff]">
              <Upload className="mb-3 h-8 w-8 text-[#0d4481]" />

              <span className="font-semibold text-[#0d4481]">
                Upload Files
              </span>

              <span className="mt-1 text-sm text-gray-500">
                Drag & drop or browse
              </span>

              <input
                type="file"
                hidden
                multiple={
                  field.type ===
                  "file-multiple"
                }
                accept={
                  field.accept
                }
                onChange={(
                  e
                ) => {
                  const files =
                    field.type ===
                    "file-multiple"
                      ? Array.from(
                          e
                            .target
                            .files
                        )
                      : e.target
                          .files[0];

                  handleChange(
                    field,
                    files
                  );
                }}
              />
            </label>

            {field.type ===
              "file" &&
              formData[
                field.name
              ] && (
                <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-[#f8fbff] p-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleChange(
                        field,
                        null
                      )
                    }
                    className="absolute right-3 top-3 z-10 rounded-full bg-white p-1 shadow"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  {formData[
                    field.name
                  ]?.type?.startsWith(
                    "image/"
                  ) ? (
                    <img
                      src={URL.createObjectURL(
                        formData[
                          field
                            .name
                        ]
                      )}
                      alt="preview"
                      className="h-48 w-full rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-32 items-center justify-center text-sm font-medium text-gray-700">
                      {
                        formData[
                          field
                            .name
                        ]?.name
                      }
                    </div>
                  )}
                </div>
              )}

            {field.type ===
              "file-multiple" &&
              Array.isArray(
                formData[
                  field.name
                ]
              ) &&
              formData[
                field.name
              ].length >
                0 && (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {formData[
                    field.name
                  ].map(
                    (
                      file,
                      index
                    ) => (
                      <div
                        key={
                          index
                        }
                        className="relative overflow-hidden rounded-lg border border-gray-200 bg-[#f8fbff] p-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const updatedFiles =
                              formData[
                                field
                                  .name
                              ].filter(
                                (
                                  _,
                                  i
                                ) =>
                                  i !==
                                  index
                              );

                            handleChange(
                              field,
                              updatedFiles
                            );
                          }}
                          className="absolute right-2 top-2 z-10 rounded-full bg-white p-1 shadow"
                        >
                          <X className="h-4 w-4" />
                        </button>

                        {file?.type?.startsWith(
                          "image/"
                        ) ? (
                          <img
                            src={URL.createObjectURL(
                              file
                            )}
                            alt="preview"
                            className="h-32 w-full rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-32 items-center justify-center text-center text-xs font-medium text-gray-700">
                            {
                              file.name
                            }
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] px-6 pb-10 pt-32">
      {config.settings
        ?.showProgressBar && (
        <div className="fixed left-0 right-0 top-0 z-50 border-b border-gray-200 bg-white/95 px-6 py-4 shadow-lg backdrop-blur-xl">
          <div className="mx-auto max-w-7xl">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-gray-800">
                  Form Completion
                </h4>

                <p className="text-xs text-gray-500">
                  Complete all required fields
                </p>
              </div>

              <div className="rounded-full bg-[#0d4481] px-4 py-1 text-sm font-bold text-white">
                {
                  completionPercentage
                }
                %
              </div>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-[#0d4481] transition-all duration-500"
                style={{
                  width: `${completionPercentage}%`
                }}
              />
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={
          handleSubmit
        }
        className="mx-auto max-w-7xl space-y-8"
      >
        <div className="bg-white p-10 shadow-lg">
          <h2 className="text-4xl font-bold tracking-tight text-[#0d4481]">
            {
              config.form
                .title
            }
          </h2>

          <p className="mt-4 max-w-3xl text-base text-gray-500">
            {
              config.form
                .description
            }
          </p>
        </div>

        {config.sections?.map(
          (section, index) => {
            const sectionFields =
              config.fields.filter(
                (
                  field
                ) =>
                  field.section ===
                  section.id
              );

            if (
              sectionFields.length ===
              0
            ) {
              return null;
            }

            return (
              <div
                key={
                  section.id
                }
                className="overflow-hidden bg-white shadow-lg"
              >
                <div className={`${section.background === '#0d4481' ? 'bg-[#0d4481]' : 'bg-[#8b1a1a]'} px-8 py-6`}>
                  <div className="flex items-start gap-5">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-lg bg-white text-lg font-bold ${section.background === '#0d4481' ? 'text-[#0d4481]' : 'text-[#8b1a1a]'}`}>
                      {index + 1}
                    </div>

                    <div>
                      <h3 className="text-2xl font-bold text-white">
                        {
                          section.title
                        }
                      </h3>

                      <p className="mt-1 text-sm text-blue-100">
                        {
                          section.description
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-8">
                  <div className="grid grid-cols-12 gap-6">
                    {sectionFields.map(
                      (
                        field
                      ) => (
                        <div
                          key={
                            field.id
                          }
                          className={`${getColSpanClass(
                            field.ui
                              ?.colSpan ||
                              12
                          )} max-md:col-span-12`}
                        >
                          {field.type !==
                            "checkbox" &&
                            field.type !==
                              "switch" && (
                              <div className="mb-3 flex items-center gap-2">
                                <label className="text-sm font-semibold text-gray-800">
                                  {
                                    field.label
                                  }

                                  {field.required && (
                                    <span className="ml-1 text-red-500">
                                      *
                                    </span>
                                  )}
                                </label>

                                {field.tooltip && (
                                  <div className="group relative">
                                    <Info className="h-4 w-4 text-gray-400" />

                                    <div className="absolute left-1/2 top-6 z-20 hidden w-56 -translate-x-1/2 rounded-lg bg-black px-3 py-2 text-xs text-white shadow-xl group-hover:block">
                                      {
                                        field.tooltip
                                      }
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                          {renderField(
                            field
                          )}

                          {errors[
                            field.name
                          ] && (
                            <p className="mt-2 text-sm font-medium text-red-500">
                              {
                                errors[
                                  field
                                    .name
                                ]
                              }
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          }
        )}

        {config.settings
          ?.stickySubmitBar && (
          <div className="sticky bottom-4 z-30 flex items-center justify-between rounded-lg bg-white px-8 py-5 shadow-2xl">
            <div>
              <h4 className="text-lg font-bold text-[#0d4481]">
                Ready to Submit?
              </h4>

              <p className="text-sm text-gray-500">
                Review your information before submission
              </p>
            </div>

            <div className="flex items-center gap-4">
              {config.settings
                ?.showResetButton && (
                <button
                  type="button"
                  onClick={
                    handleReset
                  }
                  className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-all hover:border-[#0d4481] hover:text-[#0d4481]"
                >
                  Reset
                </button>
              )}

              <button
                type="submit"
                className="rounded-lg bg-[#0d4481] px-8 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:bg-[#0b3a6e]"
              >
                {
                  config.form
                    .submitButton
                    .label
                }
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default DynamicForm;