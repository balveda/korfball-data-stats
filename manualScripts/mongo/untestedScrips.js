// untested
const checkIfLocalMatchesAndActionsHasExtraDataAndTransferToRemote =
  async () => {
    let localClient;
    let remoteClient;

    try {
      localClient = await MongoClient.connect(LOCAL_MONGO_URI);
      remoteClient = await MongoClient.connect(ONLINE_MONGO_URI);

      const localDb = localClient.db();
      const remoteDb = remoteClient.db();

      const collections = ["matches", "actions"];

      for (const collectionName of collections) {
        const localCount = await localDb
          .collection(collectionName)
          .countDocuments();
        const remoteCount = await remoteDb
          .collection(collectionName)
          .countDocuments();

        if (localCount > remoteCount) {
          const documentsToTransfer = await localDb
            .collection(collectionName)
            .find()
            .skip(remoteCount)
            .toArray();
          await remoteDb
            .collection(collectionName)
            .insertMany(documentsToTransfer);
        }
      }

      console.log("Data transfer completed successfully.");
    } catch (error) {
      console.error("Error:", error.message);
    } finally {
      await localClient.close(); // localClient is now accessible
      await remoteClient.close();
    }
  };
// untested
const checkIfDataHasChangedAndUpdateRemote = async () => {
  let localClient;
  let remoteClient;

  try {
    localClient = await MongoClient.connect(LOCAL_MONGO_URI);
    remoteClient = await MongoClient.connect(ONLINE_MONGO_URI);

    const localDb = localClient.db();
    const remoteDb = remoteClient.db();

    const collections = ["matches", "actions"];

    for (const collectionName of collections) {
      const localCollection = localDb.collection(collectionName);
      const remoteCollection = remoteDb.collection(collectionName);

      // Get remote document IDs and versions
      const remoteDocumentData = await remoteCollection
        .find({}, { projection: { _id: 1, __v: 1 } })
        .toArray();
      const remoteDocumentIDs = remoteDocumentData.map((doc) => doc._id);
      const remoteDocumentVersions = remoteDocumentData.reduce(
        (versions, doc) => {
          versions[doc._id] = doc.__v;
          return versions;
        },
        {}
      );

      // Find local documents with different versions
      const localDocumentsToUpdate = await localCollection
        .find({
          _id: { $in: remoteDocumentIDs },
          __v: { $nin: Object.values(remoteDocumentVersions) },
        })
        .toArray();

      // Update or insert documents in remote database
      for (const document of localDocumentsToUpdate) {
        try {
          await remoteCollection.updateOne(
            { _id: document._id },
            { $set: document },
            { upsert: true }
          );
        } catch (error) {
          console.error(`Error updating document: ${error.message}`);
        }
      }
    }

    console.log("Data synchronization completed successfully.");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await localClient.close();
    await remoteClient.close();
  }
};

// untested
const checkIfDataHasChangedAndUpdateLocal = async () => {
  let localClient;
  let remoteClient;

  try {
    localClient = await MongoClient.connect(LOCAL_MONGO_URI);
    remoteClient = await MongoClient.connect(ONLINE_MONGO_URI);

    const localDb = localClient.db();
    const remoteDb = remoteClient.db();

    const collections = ["matches", "actions"];

    for (const collectionName of collections) {
      const localCollection = localDb.collection(collectionName);
      const remoteCollection = remoteDb.collection(collectionName);

      // Get remote document IDs and versions
      const remoteDocumentData = await remoteCollection
        .find({}, { projection: { _id: 1, __v: 1 } })
        .toArray();
      const remoteDocumentIDs = remoteDocumentData.map((doc) => doc._id);
      const remoteDocumentVersions = remoteDocumentData.reduce(
        (versions, doc) => {
          versions[doc._id] = doc.__v;
          return versions;
        },
        {}
      );

      // Find local documents with different versions
      const localDocumentsToUpdate = await localCollection
        .find({
          _id: { $in: remoteDocumentIDs },
          __v: { $nin: Object.values(remoteDocumentVersions) },
        })
        .toArray();

      // Update or insert documents in remote database
      for (const document of localDocumentsToUpdate) {
        try {
          await remoteCollection.updateOne(
            { _id: document._id },
            { $set: document },
            { upsert: true }
          );
        } catch (error) {
          console.error(`Error updating document: ${error.message}`);
        }
      }
    }

    console.log("Data synchronization completed successfully.");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await localClient.close();
    await remoteClient.close();
  }
};
